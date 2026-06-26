# Hybrid Cooling Digital Twin Sandbox

Real-time digital-twin sandbox for **hybrid datacenter cooling** (liquid cold plates + air-side CRAC) and its eight **extension surfaces** — SLA Guard, Energy Optimizer and O&M assistant tooling that all read from one live weak-coupling engine.

This is the production implementation of the design exported from Claude Design. The original HTML/CSS/JS prototype and planning docs live under [`project/`](./project) (`Hybrid Cooling Extensions.dc.html`, `sandbox/`, `design-uploads/PLAN.md`).

## Stack

- **Backend** — FastAPI + WebSocket. A Python `HybridCoolingEngine` (`backend/app/engine.py`) implements the weak air↔liquid coupling solve (`q_liquid_actual = min(q_target, capacity)`), exposed over the REST + WS contract from `PLAN.md`.
- **Frontend** — React + Vite + TypeScript. The Extensions dashboard (Overview + EXT-1…8) and the 3-panel digital-twin engine, wired to the backend for live metrics, scenario sweeps, optimization, and the `sim_frame` stream. A TypeScript mirror of the engine (`frontend/src/lib/engine.ts`) keeps SVG rendering instant.

## Architecture

```
┌──────────── React + Vite (frontend/) ────────────┐      ┌──── FastAPI (backend/) ────┐
│ Shell · live PUE header · module nav              │      │ HybridCoolingEngine.solve()│
│ Extensions: EXT-1 Scenarios … EXT-8 Export        │ REST │  /api/engine/live          │
│ 3-panel Sandbox (scene · controls · dashboard ·   │◀────▶│  /api/scenarios /compare   │
│   HUD · liquid P&ID), phases 1→6                   │      │  /api/optimize  /solve     │
│ client engine mirror (instant SVG)                │  WS  │  /api/sim/* · geometry     │
│                                                    │◀────▶│  WS /ws/sim → sim_frame    │
└────────────────────────────────────────────────────┘      └────────────────────────────┘
```

## Run

**Backend** (port 8000):

```bash
cd backend
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
./scripts/run.sh        # uvicorn app.main:app --reload
```

**Frontend** (port 5173, proxies `/api` + `/ws` to :8000):

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The app works offline too — if the backend is down, the frontend falls back to its built-in engine mirror.

**Production single-server:** `cd frontend && npm run build` then start the backend — FastAPI serves `frontend/dist/` at `/`.

## API (subset)

| Endpoint | Purpose |
|----------|---------|
| `GET /api/engine/live` | live PUE / metrics / alarms (header + Overview) |
| `POST /api/solve` | solve an arbitrary control / scenario param set |
| `GET /api/scenarios` · `POST /api/scenarios/compare` | EXT-1 scenario list + side-by-side |
| `POST /api/optimize` | EXT-7 random-search optimizer (700 samples) |
| `GET /api/geometry/scene` · `GET /api/liquid/topology` | load-once floor plan + P&ID |
| `GET/POST /api/sim/{status,start,stop,reset,step}` | sim control |
| `WS /ws/sim` | `sim_frame` stream; accepts `set_control`/`set_speed`/`set_running`/`step`/`reset`/`set_fault` |

## Model

Quasi-steady weak coupling, tuned for correct *directional* response (a fast surrogate, **not** a CFD verification result — surfaced explicitly in EXT-4 Model Confidence):

```
pump rpm ↓ → mdot ↓ → cold-plate capacity ↓ → q_liquid ↓ → q_air ↑ → air ROM field ↑ → hotspot risk ↑
```

Demo datacenter: 2 rows × 4 racks, 8 servers each, 1 CDU, 1 CRAC (`backend/data/hybrid_dc_demo.json`). Rack **B-03** ships as a deliberate hotspot.
