"""FastAPI app — REST + WebSocket for the Hybrid Cooling Digital Twin.

Implements the API contract from PLAN.md (geometry/topology load-once, sim
control, WS sim_frame stream) plus the extension-surface endpoints the UI needs
(live engine state, scenario metrics + comparison, optimization).
"""
from __future__ import annotations

import asyncio
import json
import os
from pathlib import Path
from typing import Dict, List, Optional, Set

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from .config import LIMITS, RACKS
from .engine import default_control, solve
from .optimize import run_optimize
from .scenarios import find_scenario, list_scenarios, scenario_with_metrics
from .schemas import (
    CompareRequest,
    OptimizeRequest,
    SimStartRequest,
    SimStepRequest,
    SolveRequest,
)

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DEMO_CONFIG = DATA_DIR / "hybrid_dc_demo.json"
DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"

app = FastAPI(title="Hybrid Cooling Digital Twin", version="1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Simulation state — a single shared engine instance, streamed over WS.
# ---------------------------------------------------------------------------
class SimState:
    def __init__(self) -> None:
        self.control = default_control()
        self.running = False
        self.speed_x = 5
        self.clock_s = 360.0
        self.step = 12
        self.dt = 30.0
        self.force_fail = False

    def status(self) -> dict:
        return {
            "running": self.running,
            "speed_x": self.speed_x,
            "elapsed_s": self.clock_s,
            "step": self.step,
            "solver_status": self.solver_status(),
        }

    def solver_status(self) -> dict:
        return {
            "hydraulic": "fallback" if self.force_fail else "converged",
            "thermal_ode": "ok",
            "air_rom": "ok",
        }

    def frame(self) -> dict:
        st = solve(self.control)
        return {
            "type": "sim_frame",
            "t_s": self.clock_s,
            "step": self.step,
            "metrics": st["metrics"],
            "rackOut": st["rackOut"],
            "airInlet": st["airInlet"],
            "alarms": st["alarms"],
            "solver_status": {**self.solver_status(),
                              "alarms": [a["code"] for a in st["alarms"]]},
        }

    def advance(self) -> None:
        self.clock_s += self.dt * (self.speed_x / 5)
        self.step += 1


SIM = SimState()


class ConnectionManager:
    def __init__(self) -> None:
        self.active: Set[WebSocket] = set()

    async def connect(self, ws: WebSocket) -> None:
        await ws.accept()
        self.active.add(ws)

    def disconnect(self, ws: WebSocket) -> None:
        self.active.discard(ws)

    async def broadcast(self, message: dict) -> None:
        dead = []
        for ws in list(self.active):
            try:
                await ws.send_json(message)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)


manager = ConnectionManager()


async def _sim_loop() -> None:
    """Background loop: when running, push a sim_frame at the configured cadence.

    At speed_x=5, dt=30s the plan calls for one frame every ~6 s wall-clock; we
    scale the wall interval by speed so faster speeds stream more frequently.
    """
    while True:
        if SIM.running and manager.active:
            SIM.advance()
            await manager.broadcast(SIM.frame())
        interval = max(0.3, 6.0 / max(1, SIM.speed_x / 5))
        await asyncio.sleep(interval if SIM.running else 0.5)


@app.on_event("startup")
async def _startup() -> None:
    asyncio.create_task(_sim_loop())


# ---------------------------------------------------------------------------
# Health + config + static load-once data
# ---------------------------------------------------------------------------
@app.get("/api/health")
def health() -> dict:
    return {"ok": True, "racks": len(RACKS), "limits": LIMITS}


@app.get("/api/config")
def get_config() -> dict:
    return json.loads(DEMO_CONFIG.read_text())


@app.post("/api/config/upload")
async def upload_config(payload: dict) -> dict:
    # Echo-validate an uploaded config bundle (the UI runs full validation in EXT-5).
    required = {"metadata", "safety_limits"}
    missing = sorted(required - set(payload.keys()))
    return {"accepted": not missing, "missing": missing}


@app.get("/api/geometry/scene")
def geometry_scene() -> dict:
    """Floor plan — rack boxes + hall bounds. Load once (positions never re-sent)."""
    boxes = [{"id": r["id"], "row": r["row"], "gx": r["gx"], "servers": r["servers"]}
             for r in RACKS]
    return {"hall": {"dimensions_m": [12.0, 8.0, 3.2], "rows": 2, "cols": 4}, "boxes": boxes}


@app.get("/api/liquid/topology")
def liquid_topology() -> dict:
    """CDU -> supply manifold -> per-branch valves -> cold plates -> return manifold."""
    nodes = [{"id": "cdu1", "kind": "cdu"}, {"id": "man_sup", "kind": "manifold"},
             {"id": "man_ret", "kind": "manifold"}]
    edges = []
    for r in RACKS:
        cp = f"cp_{r['id']}"
        valve = f"v_{r['id']}"
        nodes.append({"id": cp, "kind": "cold_plate", "rack": r["id"]})
        nodes.append({"id": valve, "kind": "valve", "rack": r["id"]})
        edges += [
            {"from": "man_sup", "to": valve}, {"from": valve, "to": cp},
            {"from": cp, "to": "man_ret"},
        ]
    edges += [{"from": "cdu1", "to": "man_sup"}, {"from": "man_ret", "to": "cdu1"}]
    return {"nodes": nodes, "edges": edges}


# ---------------------------------------------------------------------------
# Engine: live state + arbitrary solve
# ---------------------------------------------------------------------------
@app.get("/api/engine/live")
def engine_live() -> dict:
    st = solve(default_control())
    return {"metrics": st["metrics"], "alarms": st["alarms"]}


@app.post("/api/solve")
def post_solve(req: SolveRequest) -> dict:
    if req.control is not None:
        control = req.control
    elif req.params is not None:
        from .engine import build_control
        control = build_control(req.params.model_dump(exclude_none=True))
    else:
        control = default_control()
    st = solve(control)
    return {"metrics": st["metrics"], "rackOut": st["rackOut"],
            "airInlet": st["airInlet"], "alarms": st["alarms"]}


# ---------------------------------------------------------------------------
# Scenarios (EXT-1)
# ---------------------------------------------------------------------------
@app.get("/api/scenarios")
def get_scenarios() -> dict:
    return {"scenarios": list_scenarios()}


@app.post("/api/scenarios/compare")
def compare_scenarios(req: CompareRequest) -> dict:
    a = find_scenario(req.a)
    b = find_scenario(req.b)
    if not a or not b:
        return JSONResponse({"error": "scenario not found"}, status_code=404)
    return {"a": scenario_with_metrics(a), "b": scenario_with_metrics(b)}


# ---------------------------------------------------------------------------
# Optimization (EXT-7)
# ---------------------------------------------------------------------------
@app.post("/api/optimize")
def post_optimize(req: OptimizeRequest) -> dict:
    return run_optimize(req.weights, req.objectives, req.variables,
                        req.constraints, req.samples)


# ---------------------------------------------------------------------------
# Simulation control (mirrors PLAN.md REST contract)
# ---------------------------------------------------------------------------
@app.get("/api/sim/status")
def sim_status() -> dict:
    return SIM.status()


@app.post("/api/sim/start")
def sim_start(req: SimStartRequest) -> dict:
    SIM.running = True
    SIM.speed_x = req.speed_x
    return SIM.status()


@app.post("/api/sim/stop")
def sim_stop() -> dict:
    SIM.running = False
    return SIM.status()


@app.post("/api/sim/reset")
def sim_reset() -> dict:
    SIM.control = default_control()
    SIM.clock_s = 360.0
    SIM.step = 12
    SIM.running = False
    SIM.force_fail = False
    return SIM.status()


@app.post("/api/sim/step")
def sim_step(req: SimStepRequest) -> dict:
    SIM.dt = req.dt
    for _ in range(max(1, req.n)):
        SIM.advance()
    return {**SIM.status(), "frame": SIM.frame()}


# ---------------------------------------------------------------------------
# WebSocket — sim_frame stream + control commands
# ---------------------------------------------------------------------------
@app.websocket("/ws/sim")
async def ws_sim(ws: WebSocket) -> None:
    await manager.connect(ws)
    try:
        # On connect, push the current frame immediately (resync after reconnect).
        await ws.send_json(SIM.frame())
        while True:
            raw = await ws.receive_text()
            try:
                msg = json.loads(raw)
            except json.JSONDecodeError:
                continue
            mtype = msg.get("type")
            if mtype == "set_control" and isinstance(msg.get("control"), dict):
                SIM.control = msg["control"]
                await ws.send_json(SIM.frame())
            elif mtype == "set_speed":
                SIM.speed_x = int(msg.get("speed_x", SIM.speed_x))
            elif mtype == "set_running":
                SIM.running = bool(msg.get("running", SIM.running))
            elif mtype == "set_fault":
                SIM.force_fail = bool(msg.get("force_fail", False))
            elif mtype == "reset":
                SIM.control = default_control()
                SIM.clock_s = 360.0
                SIM.step = 12
                SIM.force_fail = False
                await ws.send_json(SIM.frame())
            elif mtype == "step":
                SIM.advance()
                await ws.send_json(SIM.frame())
    except WebSocketDisconnect:
        manager.disconnect(ws)
    except Exception:
        manager.disconnect(ws)


# ---------------------------------------------------------------------------
# Serve the built frontend (production single-server mode), if present.
# ---------------------------------------------------------------------------
if DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(DIST_DIR), html=True), name="static")
