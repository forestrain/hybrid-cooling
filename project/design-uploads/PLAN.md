# Hybrid Cooling Real-Time Simulation — Project Plan

> **Product name**: Hybrid Cooling Digital Twin Sandbox / 混合冷却数字孪生沙盒
> **Code name**: `hybrid_cooling`
> **Last updated**: 2026-06-16 (incorporated plan review v1)

## Context

Build a new project that simulates **hybrid datacenter cooling** (liquid + air) in real time via a 3D web interface. Two reference projects provide most of the building blocks:

- **CFDDisplayWeb**: FastAPI + Three.js 3D visualization for air-side CFD data. Contributes the geometry rendering pipeline, ROM (Reduced Order Model) air thermal solver, IDW interpolation, voxelization, GPU slice shaders, and the entire Three.js scene.
- **DiffLiquidTwin**: PyTorch-based differentiable liquid cooling digital twin. Contributes the physics models (Darcy-Weisbach, ε-NTU, Newton hydraulic solver, ODE thermal integrator, component library).

"Hybrid cooling" means: high-TDP servers have liquid cold plates removing 60–90% of heat; the remaining air-side heat is handled by CRAC/CRAH units. The goal is not to simply display two sub-systems side by side, but to build a real-time digital twin sandbox usable for:

- What-if analysis
- Control strategy validation
- Hotspot risk early warning
- Pump speed / valve / CRAC setpoint optimization
- Hybrid cooling O&M assistant simulation

---

## Directory / File Structure

```
hybrid_cooling/
├── requirements.txt
├── PLAN.md
├── scripts/
│   └── run.sh                         # uvicorn launch helper
├── data/
│   ├── hybrid_dc_demo.json            # sample DC config (see schema below)
│   └── baseline_air.npz              # synthetic air temperature seed (generated once)
├── python/
│   ├── server.py                      # FastAPI: REST + WebSocket + asyncio sim loop
│   └── hybrid_cooling/
│       ├── __init__.py
│       ├── config_loader.py           # parse hybrid_dc_demo.json → domain objects
│       ├── geometry_parser.py         # ← adapted from CFDDisplayWeb
│       ├── colormap.py                # ← copied from CFDDisplayWeb data_util.py
│       ├── volume.py                  # ← copied from CFDDisplayWeb volume.py
│       ├── air/
│       │   ├── __init__.py
│       │   ├── rom_solver.py          # ← port of CFDDisplayWeb rom/solver.py (T_supply injectable)
│       │   ├── influence.py           # ← copied from CFDDisplayWeb rom/influence.py
│       │   └── sources.py             # ← copied from CFDDisplayWeb rom/sources.py
│       ├── liquid/
│       │   ├── __init__.py
│       │   ├── fluid_props.py         # ← NumPy port of DiffLiquidTwin physics/fluid_properties.py
│       │   ├── pressure_drop.py       # ← NumPy port of DiffLiquidTwin physics/pressure_drop.py
│       │   ├── heat_transfer.py       # ← NumPy port of DiffLiquidTwin physics/heat_transfer.py
│       │   ├── components.py          # Pump, Pipe, ColdPlate, HeatExchanger, Valve (NumPy)
│       │   ├── topology.py            # NetworkX digraph + incidence matrix (scipy sparse)
│       │   ├── hydraulic_solver.py    # Newton solve via scipy.optimize.fsolve
│       │   └── transient_solver.py    # scipy.integrate.solve_ivp (RK45)
│       └── coupling/
│           ├── __init__.py
│           └── hybrid_engine.py       # HybridCoolingEngine: orchestrates air↔liquid per step
├── tests/
│   ├── test_air_rom.py
│   ├── test_liquid_hydraulics.py
│   ├── test_cold_plate_energy.py
│   ├── test_hybrid_coupling.py
│   └── test_api_contract.py
├── docs/
│   ├── physics_assumptions.md         # model boundaries and limitations
│   ├── api_contract.md
│   └── model_validation.md
└── web/
    ├── index.html                      # 3-panel layout shell
    ├── styles.css
    ├── main.js                         # bootstrap, WS wiring, sim state machine
    ├── api.js                          # REST fetch wrappers (load static data once)
    ├── ws_client.js                    # WebSocket with exponential-backoff reconnect
    ├── scene.js                        # ← copied from CFDDisplayWeb (Three.js 3D scene)
    ├── colormap.js                     # ← copied from CFDDisplayWeb
    ├── dashboard.js                    # PUE/WUE gauges, metrics, alarm panel
    ├── liquid_diagram.js              # 2D Canvas CDU→cold-plate schematic (floating panel)
    └── controls.js                    # load sliders, pump RPM, valve, CRAC setpoint
```

---

## What Gets Reused vs. New

### Copy directly (no changes needed)

| Source | Destination |
|--------|-------------|
| `CFDDisplayWeb/python/cfd_display/colormap.py` | `python/hybrid_cooling/colormap.py` |
| `CFDDisplayWeb/python/cfd_display/volume.py` | `python/hybrid_cooling/volume.py` |
| `CFDDisplayWeb/python/cfd_display/rom/influence.py` | `python/hybrid_cooling/air/influence.py` |
| `CFDDisplayWeb/python/cfd_display/rom/sources.py` | `python/hybrid_cooling/air/sources.py` |
| `CFDDisplayWeb/web/scene.js` | `web/scene.js` |
| `CFDDisplayWeb/web/colormap.js` | `web/colormap.js` |

### Adapt (minor changes)

| Source | Destination | Change |
|--------|-------------|--------|
| `CFDDisplayWeb/python/cfd_display/geometry_parser.py` | `geometry_parser.py` | Also parses `liquid_topology` section |
| `CFDDisplayWeb/python/cfd_display/rom/solver.py` | `air/rom_solver.py` | Make `T_supply` injectable at runtime from CRAC setpoint (currently hardcoded to 298.15 K) |

### NumPy port (drop PyTorch, keep physics)

| Source | Destination | Change |
|--------|-------------|--------|
| `DiffLiquidTwin/physics/fluid_properties.py` | `liquid/fluid_props.py` | `torch.Tensor` → `float` / `np.ndarray` |
| `DiffLiquidTwin/physics/pressure_drop.py` | `liquid/pressure_drop.py` | `torch.sigmoid` → `scipy.special.expit` |
| `DiffLiquidTwin/physics/heat_transfer.py` | `liquid/heat_transfer.py` | Pure NumPy; same ε-NTU formulas |
| `DiffLiquidTwin/components/cold_plate.py` | `liquid/components.py` (`ColdPlate`) | ODE via `solve_ivp`; no `torchdiffeq` |
| `DiffLiquidTwin/components/heat_exchanger.py` | `liquid/components.py` (`HeatExchanger`) | ε-NTU 3-state ODE via `solve_ivp` |
| `DiffLiquidTwin/components/pump.py`, `pipe.py`, `valve.py` | `liquid/components.py` | NumPy; pump head as quadratic curve |

### New code

| File | Purpose |
|------|---------|
| `coupling/hybrid_engine.py` | Weak coupling: actual liquid heat → residual air heat → metrics |
| `server.py` | FastAPI + WebSocket + asyncio simulation loop |
| `config_loader.py` | Unified JSON parser |
| `data/hybrid_dc_demo.json` | Sample datacenter config |
| `web/main.js`, `ws_client.js` | Frontend bootstrap + WebSocket client |
| `web/dashboard.js` | Live PUE/WUE/alarm metrics panel + solver status bar |
| `web/liquid_diagram.js` | 2D Canvas CDU→cold-plate loop schematic |
| `web/controls.js` | Load sliders, pump RPM, valve opening, CRAC setpoint |
| `docs/physics_assumptions.md` | Model boundaries documentation |

---

## Physics Coupling Architecture — Weak Coupling

The key correction from the plan review: `liquid_coverage` is a **target**, not a guarantee. Actual liquid heat removed depends on cold plate capacity, flow rate, and inlet temperature.

```python
# Per server, each step:
q_liquid_target   = server.power_w * server.liquid_coverage
q_liquid_capacity = cold_plate.compute_heat_removal(
    T_plate     = T_plate,
    T_coolant_in= T_in,
    mdot        = mdot,      # from hydraulic solve
    hA          = hA,
)
q_liquid_actual = min(q_liquid_target, q_liquid_capacity)
q_air           = server.power_w - q_liquid_actual
```

This creates the physically correct causal chain:

```
Pump speed ↓
  → mdot ↓
    → cold plate heat removal capacity ↓
      → q_liquid_actual ↓
        → q_air ↑
          → air ROM temperature field ↑
            → hotspot risk ↑
```

---

## HybridCoolingEngine — Step Sequence

`HybridCoolingEngine.step(dt, control)` runs in this order every simulation tick:

```
1. Read control state
   · server_loads (W per server)
   · pump rpm_fraction per pump
   · valve opening per valve
   · CRAC/CRAH setpoint (°C)

2. Compute P_server per server from control

3. Liquid hydraulic solve (quasi-steady, Newton)
   · Output: node pressures, branch flow rates, mdot per cold plate

4. Liquid thermal ODE integration (solve_ivp RK45, window = dt)
   · Input: mdot per cold plate, P_server per server
   · Output: T_plate per cold plate, coolant outlet T, CDU/HX state
   · Derive: q_liquid_actual = min(q_target, q_capacity) per server

5. Compute residual air heat per server
   · q_air = P_server - q_liquid_actual

6. Air ROM step
   · source_loads = {srv_id: q_air}
   · T_supply = CRAC setpoint
   · T_current += α × (T_steady(Q_air) − T_current)

7. Compute metrics
   · PUE, WUE, liquid_fraction_actual, air_residual_fraction
   · cooling_margin = T_limit - max(T_plate, T_air_max)
   · pump_efficiency_proxy = Q_liquid_removed / pump_power
   · CDU ΔT = T_return - T_supply
   · solver_status: OK / Warning / Failed

8. Generate sim_frame and push via WebSocket
```

Full data flow:

```
Server Load (W)
   ↓
IT Power Model
   ↓
Liquid Cooling Solver ─────────────────────────────────────┐
   ├─ Hydraulic Network: flow / pressure                   │
   └─ Thermal ODE: cold plate / coolant / CDU             │
         ↓                                                  │
   q_liquid_actual (W)                                     │
         ↓                                                  │
   Residual Air Heat (W)                                   │
         ↓                                                  │
   Air ROM Solver                                          │
         ↓                                                  │
   3D Thermal Field + Metrics + Alarms                     │
         ↓                                                  │
   WebSocket → Three.js + Dashboard ◄──────────────────────┘
```

---

## Backend API

### REST Endpoints

```
GET  /api/geometry/scene              → {boxes, hall}  (Three.js scene graph, load once)
GET  /api/air/points/static           → {count, positions}  (load once, no colors)
GET  /api/liquid/topology             → {nodes, edges}  (load once for diagram)
GET  /api/air/volume?res=0.2          → {nx,ny,nz, bounds, temperaturesB64}
GET  /api/air/slice?axis=y&percent=0.5
GET  /api/sim/status                  → {running, speed_x, elapsed_s, step, solver_status}
POST /api/sim/start                   body: {"speed_x": 5}
POST /api/sim/stop
POST /api/sim/reset
POST /api/sim/step                    body: {"n":1, "dt":30}
POST /api/control/server-loads        body: {"loads": {"srv_id": 350}}
POST /api/control/pump                body: {"pump_id":"p1", "rpm_fraction":0.75}
POST /api/control/valve               body: {"valve_id":"v1", "opening":0.6}
POST /api/control/crac                body: {"crac_id":"c1", "setpoint_c":20.0}
POST /api/config/upload               multipart: JSON file upload
```

### WebSocket (`WS /ws/sim`) — Dynamic Data Only

Positions are loaded once via REST. The WebSocket frame carries **only dynamic scalars and temperature arrays** to minimize bandwidth.

**Server → Client push** (every simulation step):

```json
{
  "type": "sim_frame",
  "t_s": 360.0,
  "air": {
    "temperatures": "<base64 float32 array, length = point count>",
    "t_min_c": 20.1,
    "t_max_c": 31.4
  },
  "liquid": {
    "component_states": {
      "cp_rack01_srv01": { "T_plate_K": 318.0, "q_w": 320.0, "mdot_kg_s": 0.015 },
      "pump1":           { "head_pa": 45000, "rpm": 2400 },
      "cdu1":            { "T_supply_K": 291.0, "T_return_K": 301.5 }
    },
    "node_temps": { "manifold_sup": 291.0, "manifold_ret": 303.0 }
  },
  "metrics": {
    "pue": 1.32,
    "wue": 0.8,
    "liquid_fraction_actual": 0.72,
    "air_residual_fraction": 0.28,
    "cooling_margin_k": 8.5,
    "pump_efficiency_proxy": 0.68,
    "cdu_delta_t_k": 10.5,
    "t_supply_c": 18.0,
    "t_return_c": 28.5
  },
  "solver_status": {
    "hydraulic": "converged",
    "thermal_ode": "ok",
    "air_rom": "ok",
    "alarms": []
  }
}
```

**Client → Server** (control commands):

```json
{ "type": "set_control", "control": { "server_loads": {"rack01_srv01": 350}, "pump_rpm_fraction": {"pump1": 0.8} } }
```

**Frontend principle**: colors are computed in the browser from `temperatures` + `colormap.js`. Positions never re-sent after initial load.

---

## Data Config Format (`hybrid_dc_demo.json`)

Extended from original plan to include `controls`, `safety_limits`, and `air_model`:

```json
{
  "metadata": {
    "dc_id": "hybrid_demo_v1",
    "version": "1.0",
    "description": "Hybrid liquid+air cooling demo datacenter"
  },

  "geometry": {
    // same schema as amazing_project.export.json from CFDDisplayWeb
    // geometry_parser.py reads this section unchanged
    "models": { "geometryModels": {}, "powerModels": {} },
    "constructions": { "racks": {} },
    "hall": { "plane": [] }
  },

  "servers": [
    {
      "server_id": "rack_01_srv_01",
      "rack_id": "rack_01",
      "rated_power_w": 500,
      "liquid_coverage": 0.80,
      "cold_plate_id": "cp_rack01_srv01"
    }
  ],

  "liquid_topology": {
    // same edge-list schema as liquid_dc_v2.json from DiffLiquidTwin
    "fluids": [{"fluid_id": "water", "rho": 992.2, "mu": 0.000653}],
    "specifications": {
      "pump_spec": [],
      "pipe_spec": [],
      "coldplate_spec": [],
      "heat_exchanger_spec": []
    },
    "edges": []
  },

  "air_model": {
    "crac_units": [
      { "crac_id": "crac1", "setpoint_c": 22.0, "fan_power_w": 3000, "cop": 3.5 }
    ],
    "tau_s": 420.0
  },

  "controls": {
    "pump": { "default_rpm_fraction": 0.8, "rated_power_w": 1500 },
    "valve": { "default_opening": 1.0 },
    "crac": { "default_setpoint_c": 22.0 }
  },

  "safety_limits": {
    "server_air_inlet_max_c": 32.0,
    "cold_plate_max_c": 65.0,
    "coolant_supply_max_c": 35.0,
    "coolant_return_max_c": 45.0,
    "rack_power_max_w": 80000
  },

  "simulation": {
    "dt_s": 30.0,
    "ode_method": "RK45",
    "default_speed_x": 5
  }
}
```

---

## UI Layout

```
+-- left panel (280px) ---+------- 3D viewport (flex-grow) --------+-- right panel (300px) --+
| Server load sliders     |  Three.js canvas                       | PUE / WUE gauges        |
| Pump RPM slider         |  + thermography faces on racks         | Supply / return temps   |
| Valve opening           |  + air temperature point cloud         | CDU ΔT                  |
| CRAC setpoint           |  + axis-aligned slice planes           | liquid_fraction_actual  |
| Liquid coverage per rack|                                        | air_residual_fraction   |
| Visualization toggles   |  Bottom HUD:                           | cooling_margin          |
|   · Show geometry       |  ▶ ⏸ ⏭ ↺   Speed: 1× 5× 10×          | Per-rack split chart    |
|   · Show air field      |  Sim time: 06:42                       | Rolling 10-min chart    |
|   · Show liquid loop    |                                        |                         |
|   · Slice controls      |  Status bar:                           | ALARM panel             |
|                         |  Hydraulic: Converged                  | (safety_limits driven)  |
|                         |  Thermal ODE: OK                       |                         |
|                         |  Air ROM: OK                           |                         |
|                         |  Realtime: 5.0×  Latency: 120ms        |                         |
+-------------------------+----------------------------------------+-------------------------+
```

Rack click → opens rack detail panel (liquid coverage slider + per-server load controls), same pattern as CFDDisplayWeb.

---

## PUE / Metrics Formulas

```
# Full PUE (with COP model)
cooling_rejection_power = (Q_air_total / COP_air) + (Q_liquid_total / COP_cdu)
PUE = (IT_power + pump_power + crac_fan_power + cooling_rejection_power) / IT_power

# MVP-phase simplified PUE (Phases 1–4)
PUE_simple = (IT_power + pump_power + crac_fan_power) / IT_power

# Hybrid-specific metrics
liquid_fraction_actual    = Q_liquid_actual_total / IT_power_total
air_residual_fraction     = Q_air_total / IT_power_total
cooling_margin            = T_limit - max(T_plate_max, T_air_inlet_max)
pump_efficiency_proxy     = Q_liquid_removed / pump_power
CDU_delta_T               = T_return - T_supply
```

---

## Implementation Priority & Phases

### Priority ordering (P0 = must-have for any demo)

```
P0 — 3D scene + REST geometry + WS infrastructure working
P1 — CFD-based Air-side ROM running, 3D temperature field updating
P2 — Liquid minimal closed loop (Phase 3A)
P3 — Weak coupling: q_liquid_actual → q_air → ROM
P4 — Dashboard, solver status bar, alarms
P5 — Full liquid hydraulic network (Phase 3B: NetworkX + Newton)
P6 — Real data ingestion or CFD calibration data
```

---

### Phase 1 — Static 3D scene (Days 1–2) `P0`

Create `hybrid_dc_demo.json` (2 rows × 4 racks, 8 servers each, 1 CDU, 1 CRAC). Adapt `geometry_parser.py`. Stub `server.py` with `/api/geometry/scene` and `/api/air/points/static`. Copy `scene.js` / `colormap.js`. Write 3-panel `index.html`.

**Done when:** 3D datacenter with rack boxes and labels renders in browser; orbit controls work; static point positions loaded via REST.

---

### Phase 2 — CFD-based Air-side ROM (Days 3–4) `P1`

Port `air/rom_solver.py` (make `T_supply` injectable) as a **CFD-derived / CFD-calibrated reduced-order model** — the ROM is built from an offline CFD baseline, not an arbitrary empirical temperature field or plain interpolation animation. Until a real CFD baseline is available, generate a synthetic CFD-like seed `baseline_air.npz` to stand in for it. Expose `/api/air/volume`. In `main.js`: load static positions once, subscribe to WS temperature arrays, recolor points in browser using `colormap.js`.

**Done when:** changing a server load slider causes the 3D point cloud colors to update without re-fetching positions, and the UI clearly labels the air ROM as CFD-based (`Synthetic CFD-like baseline` during this demo phase; `CFD-derived` / `CFD-calibrated` once real CFD data is loaded).

---

### Phase 3A — Liquid minimal closed loop (Days 5–6) `P2`

Implement simplified liquid model only — no full NetworkX topology yet:

- Single pump (quadratic head curve)
- Single CDU / heat exchanger (ε-NTU, simplified)
- Multiple cold plates in parallel (fixed pipe resistance, proportional flow split)
- `ColdPlate.compute_heat_removal(T_plate, T_in, mdot, hA)` — lumped RC
- `scipy.integrate.solve_ivp` for cold plate temperature ODE

Write `tests/test_cold_plate_energy.py`.

**Done when:** server load change drives cold plate temperature change and CDU return temperature change in a unit test; `q_liquid_actual = min(target, capacity)` behaves correctly.

---

### Phase 3B — Full liquid hydraulic network (Days 7–9) `P5`

Upgrade to complete network solver (can be deferred until after Phase 4):

- `liquid/topology.py`: NetworkX digraph, incidence matrix (scipy sparse)
- `liquid/pressure_drop.py`: Darcy-Weisbach, valve K, pump curve
- `liquid/hydraulic_solver.py`: Newton iteration via `scipy.optimize.fsolve`; solver fallback on convergence failure (preserve last frame state + emit warning)
- `liquid/transient_solver.py`: `solve_ivp` with proper RHS assembly from graph

Write `tests/test_liquid_hydraulics.py`.

**Done when:** `pytest tests/test_liquid_hydraulics.py` passes — mass conservation at all junction nodes, pressure drop matches Darcy-Weisbach hand calc.

---

### Phase 4 — Weak coupling + WebSocket (Days 10–12) `P3`

Write `coupling/hybrid_engine.py` with the full 8-step sequence above. Add `WS /ws/sim` endpoint. Add asyncio simulation loop in `server.py`. Write `ws_client.js` (exponential-backoff reconnect; on reconnect, re-fetch static data, do not recreate scene objects).

**Done when:** browser receives `sim_frame` at configured cadence; reducing pump RPM causes cold plate temperature to rise and air field to warm proportionally.

---

### Phase 5 — Dashboard + controls + solver status (Days 13–15) `P4`

Write `dashboard.js` (PUE/WUE, cooling_margin, alarm panel driven by `safety_limits`). Write `liquid_diagram.js` (2D Canvas loop schematic, temperature-color-coded nodes). Write `controls.js` (load, pump, valve, CRAC sliders). Add **solver status bar** to bottom HUD:

```
Hydraulic: Converged | Thermal ODE: OK | Air ROM: OK | 5.0× | 120ms
```

Write `docs/physics_assumptions.md` (see content below).

**Done when:** changing pump RPM causes CDU ΔT change visible in dashboard; alarm fires when `T_plate > cold_plate_max_c` from `safety_limits`.

---

### Phase 6 — Polish (Days 16–17)

`POST /api/config/upload`, point-cloud stride option, error handling (solver convergence failure → fallback + `solver_status.hydraulic = "fallback"`), README quickstart, `docs/model_validation.md`.

---

## `docs/physics_assumptions.md` Content

```
1. Air-side ROM is not full CFD; it is a first-order relaxation surrogate for fast approximation.
2. Liquid hydraulic model is quasi-steady (hydraulics frozen per dt window).
3. Cold plate thermal model is lumped RC / ε-NTU approximation (not spatially resolved).
4. Air and liquid are weakly coupled within each step (explicit split, no inner iteration).
5. CRAC/CRAH is simplified to a fixed supply temperature + fan power model.
6. CDU/HX uses equivalent COP or equivalent effectiveness in MVP.
7. All real-time results are for trend analysis, control strategy validation, and what-if
   analysis — they are NOT equivalent to a full CFD verification result.
```

---

## Verification Checklist

### Static correctness

| Check | Expected result |
|-------|----------------|
| Air ROM: +1 kW server load → downstream temp | `T_steady` rises proportionally at sensor points downstream |
| Liquid hydraulics: mass conservation | `Σ Q_in = Σ Q_out` at every junction node |
| Cold plate energy balance | `T_out = T_in + Q / (ṁ × cp)` matches `solve_ivp` output |
| Coupling power split | `q_liquid_actual + q_air == P_server` for every server |
| PUE sanity bounds | 1.0 < PUE < 2.0 for all realistic input combinations |

### Dynamic response tests

| Scenario | Expected result |
|----------|----------------|
| Pump speed ↓ | mdot ↓ → cold plate temp ↑ → q_liquid_actual ↓ → q_air ↑ |
| CRAC setpoint ↑ | Air temperature field shifts up globally |
| `liquid_coverage` ↑ per rack | q_air ↓, CDU return temp ↑ |
| Single server load step change | Corresponding cold plate T rises first, then coolant outlet T rises |
| CDU supply temperature ↑ | Cold plate temp ↑, q_air may increase if capacity is exceeded |
| WebSocket disconnect + reconnect | Frontend auto-recovers; no duplicate scene objects created |
| Solver convergence failure | Last frame state preserved; `solver_status.hydraulic = "fallback"` pushed |
| `T_plate > cold_plate_max_c` | Dashboard alarm fires; status bar shows WARNING |
| `dt` increased | Solver remains stable, or auto-clamps max step size |
| `speed_x` increased | WS push cadence scales correctly; no visible frontend stutter |

### Performance

| Check | Target |
|-------|--------|
| WebSocket cadence | At `speed_x=5, dt=30s` → one frame every 6 s wall-clock |
| WS frame size | < 50 KB per frame (temperatures array + scalars only, no positions) |
| 3D render | >30 FPS at 1920×1080 with thermography + 5 000-point cloud |

---

---

# 混合冷却实时仿真项目规划（中文版）

> **产品展示名**：混合冷却数字孪生沙盒
> **代码名**：`hybrid_cooling`
> **最后更新**：2026-06-16（已根据 Plan Review v1 更新）

## 背景与目标

在 `/Users/liutianshu/Documents/CodeProject/hybrid_cooling/` 下新建一个项目，通过 3D Web 界面对数据中心**混合冷却系统**（液冷 + 气冷）进行实时仿真。项目参考两个已有工程：

- **CFDDisplayWeb**：FastAPI + Three.js 实现的气侧 CFD 数据三维可视化系统。
- **DiffLiquidTwin**：基于 PyTorch 的可微分液冷数字孪生框架。

最终目标不是简单展示两个子系统，而是构建一个可用于：

- What-if 分析
- 控制策略验证
- 热点风险预警
- 泵速 / 阀门 / 精空设定值优化
- 混合冷却 O&M 仿真助手

的**实时数字孪生沙盒**。

---

## 目录与文件结构

```
hybrid_cooling/
├── requirements.txt
├── PLAN.md
├── scripts/
│   └── run.sh
├── data/
│   ├── hybrid_dc_demo.json            # 示例数据中心配置
│   └── baseline_air.npz              # 合成基准气温场（一次性生成）
├── python/
│   ├── server.py                      # FastAPI 主服务：REST + WebSocket + asyncio 仿真循环
│   └── hybrid_cooling/
│       ├── __init__.py
│       ├── config_loader.py
│       ├── geometry_parser.py         # ← 改编自 CFDDisplayWeb
│       ├── colormap.py                # ← 复制自 CFDDisplayWeb
│       ├── volume.py                  # ← 复制自 CFDDisplayWeb
│       ├── air/
│       │   ├── rom_solver.py          # ← 移植自 CFDDisplayWeb rom/solver.py（T_supply 可注入）
│       │   ├── influence.py
│       │   └── sources.py
│       ├── liquid/
│       │   ├── fluid_props.py         # ← NumPy 版 DiffLiquidTwin
│       │   ├── pressure_drop.py
│       │   ├── heat_transfer.py
│       │   ├── components.py          # Pump、Pipe、ColdPlate、HeatExchanger、Valve
│       │   ├── topology.py
│       │   ├── hydraulic_solver.py
│       │   └── transient_solver.py
│       └── coupling/
│           └── hybrid_engine.py       # HybridCoolingEngine
├── tests/
│   ├── test_air_rom.py
│   ├── test_liquid_hydraulics.py
│   ├── test_cold_plate_energy.py
│   ├── test_hybrid_coupling.py
│   └── test_api_contract.py
├── docs/
│   ├── physics_assumptions.md
│   ├── api_contract.md
│   └── model_validation.md
└── web/
    ├── index.html
    ├── styles.css
    ├── main.js
    ├── api.js
    ├── ws_client.js
    ├── scene.js                        # ← 复制自 CFDDisplayWeb
    ├── colormap.js                     # ← 复制自 CFDDisplayWeb
    ├── dashboard.js
    ├── liquid_diagram.js
    └── controls.js
```

---

## 物理耦合架构 — 弱耦合模型

**关键修正**：`liquid_coverage` 是目标覆盖率，不是固定比例。实际液冷带走热量由冷板能力、流量、进水温度共同决定：

```python
q_liquid_target   = server.power_w * server.liquid_coverage
q_liquid_capacity = cold_plate.compute_heat_removal(
    T_plate      = T_plate,
    T_coolant_in = T_in,
    mdot         = mdot,   # 来自水力求解
    hA           = hA,
)
q_liquid_actual = min(q_liquid_target, q_liquid_capacity)
q_air           = server.power_w - q_liquid_actual
```

真实的因果链：

```
泵速下降
  → mdot 下降
    → 冷板带热能力下降
      → q_liquid_actual 下降
        → q_air 上升
          → 气侧 ROM 温度场升高
            → 热点风险增加
```

---

## HybridCoolingEngine — 每步执行顺序

```
1. 读取控制量（服务器负载、泵转速、阀门开度、精空设定值）

2. 计算每台服务器总功率 P_server

3. 液侧水力求解（准稳态 Newton）
   → 各节点压力、各支路流量、各冷板 mdot

4. 液侧热 ODE 积分（solve_ivp RK45，窗口 = dt）
   → 冷板温度、冷却液出水温度、CDU/换热器状态
   → q_liquid_actual = min(q_target, q_capacity)

5. 计算气侧余热
   → q_air = P_server − q_liquid_actual

6. 气侧 ROM 步进
   → source_loads = {srv_id: q_air}
   → T_supply = 精空设定值
   → T_current += α × (T_steady(Q_air) − T_current)

7. 计算指标
   → PUE、WUE、liquid_fraction_actual、air_residual_fraction
   → cooling_margin、CDU ΔT、pump_efficiency_proxy
   → solver_status（OK / Warning / Failed）
   → alarm 列表（基于 safety_limits）

8. 生成 sim_frame 并通过 WebSocket 推送
```

---

## 后端 API

### REST 接口（静态数据一次性加载）

```
GET  /api/geometry/scene              → {boxes, hall}（场景图，只加载一次）
GET  /api/air/points/static           → {count, positions}（点云位置，只加载一次）
GET  /api/liquid/topology             → {nodes, edges}（液冷拓扑，只加载一次）
GET  /api/air/volume?res=0.2
GET  /api/air/slice?axis=y&percent=0.5
GET  /api/sim/status
POST /api/sim/start                   body: {"speed_x": 5}
POST /api/sim/stop / reset / step
POST /api/control/server-loads
POST /api/control/pump / valve / crac
POST /api/config/upload
```

### WebSocket（仅推送动态数据）

**静态数据通过 REST 加载一次；WS 帧只推温度数组 + 标量指标，不含位置信息。**

```json
{
  "type": "sim_frame",
  "t_s": 360.0,
  "air": {
    "temperatures": "<base64 float32 数组，长度 = 点数>",
    "t_min_c": 20.1,
    "t_max_c": 31.4
  },
  "liquid": {
    "component_states": {
      "cp_rack01_srv01": {"T_plate_K": 318.0, "q_w": 320.0, "mdot_kg_s": 0.015},
      "cdu1": {"T_supply_K": 291.0, "T_return_K": 301.5}
    },
    "node_temps": {"manifold_sup": 291.0, "manifold_ret": 303.0}
  },
  "metrics": {
    "pue": 1.32,
    "liquid_fraction_actual": 0.72,
    "air_residual_fraction": 0.28,
    "cooling_margin_k": 8.5,
    "cdu_delta_t_k": 10.5
  },
  "solver_status": {
    "hydraulic": "converged",
    "thermal_ode": "ok",
    "air_rom": "ok",
    "alarms": []
  }
}
```

**前端原则**：颜色由浏览器根据 `temperatures` + `colormap.js` 计算；位置数据永远不重发。

---

## 数据配置格式扩展（`hybrid_dc_demo.json`）

新增 `controls`、`safety_limits`、`air_model` 三个顶层段：

| 段落 | 用途 |
|------|------|
| `geometry` | 机房几何，`geometry_parser.py` 直接读取 |
| `servers` | 服务器列表，含 `liquid_coverage` 和 `cold_plate_id` |
| `liquid_topology` | 液冷拓扑，`config_loader.py` 构建 NetworkX 图 |
| `air_model` | 精空单元配置、`tau_s` |
| `controls` | 泵/阀/精空默认控制量 |
| `safety_limits` | 告警阈值，驱动 dashboard alarm 面板 |
| `simulation` | dt、ODE 方法、默认速度倍率 |

---

## UI 布局

```
+-- 左侧面板（280px）--+------- 3D 视口（弹性宽度）--------+-- 右侧面板（300px）--+
| 服务器负载滑块       |  Three.js 画布                    | PUE / WUE 仪表盘    |
| 泵转速滑块           |  + 机架热成像贴图                 | 供回水温度 / CDU ΔT |
| 阀门开度             |  + 气侧温度点云                   | 液冷实际占比        |
| 精空设定值           |  + 轴对齐切片平面                 | 气侧余热占比        |
| 液冷覆盖率（各机架） |                                    | cooling_margin      |
| 可视化开关           |  底部 HUD：                       | 各机架分配图        |
|                      |  ▶ ⏸ ⏭ ↺   速度：1× 5× 10×      | 滚动 10 分钟折线图  |
|                      |  仿真时间：06:42                  | ALARM 面板          |
|                      |                                    |                     |
|                      |  状态条：                         |                     |
|                      |  水力：Converged                  |                     |
|                      |  热 ODE：OK                       |                     |
|                      |  气侧 ROM：OK                     |                     |
|                      |  5.0×  延迟：120ms                |                     |
+----------------------+------------------------------------+---------------------+
```

---

## 实施优先级与阶段

### 优先级排序（P0 = Demo 必须完成）

```
P0 — 3D 场景 + REST 几何 + WS 基础设施可用
P1 — 基于 CFD 的气侧 ROM 运行，3D 温度场更新
P2 — 液冷最小闭环（阶段 3A）
P3 — 弱耦合：q_liquid_actual → q_air → ROM
P4 — 仪表盘、Solver Status 条、告警
P5 — 完整液冷水力网络（阶段 3B）
P6 — 接入真实数据或 CFD 校准数据
```

### 阶段一：静态 3D 场景（第 1–2 天）`P0`

**完成标志**：浏览器渲染出带标签的机架场景，轨道控制器正常，点云位置通过 REST 加载一次。

### 阶段二：基于 CFD 的气侧 ROM（第 3–4 天）`P1`

移植 `air/rom_solver.py`（`T_supply` 可注入），将其定义为基于离线 CFD 基准数据构建的**降阶模型（CFD-derived / CFD-calibrated）**，而不是凭空生成的经验温度场或简单插值动画。当前阶段尚无真实 CFD 数据，先用合成的 CFD-like 基准 `baseline_air.npz` 代替。

**完成标志**：拖动负载滑块，点云颜色实时更新，无需重新拉取位置数据；UI 明确标注气侧 ROM 为 CFD-based（本演示阶段显示 `Synthetic CFD-like baseline`，接入真实 CFD 数据后切换为 `CFD-derived` / `CFD-calibrated`）。

### 阶段 3A：液冷最小闭环（第 5–6 天）`P2`

单泵 + 单 CDU + 多冷板并联 + 固定管阻 + `compute_heat_removal()` 弱耦合接口。

**完成标志**：服务器负载变化驱动冷板温度变化和 CDU 回水温度变化，单元测试通过。

### 阶段 3B：完整液冷水力网络（第 7–9 天）`P5`

NetworkX 拓扑 + Darcy-Weisbach + Newton/fsolve + 求解失败 fallback。

**完成标志**：`pytest tests/test_liquid_hydraulics.py` 通过，质量守恒验证正确。

### 阶段四：弱耦合 + WebSocket（第 10–12 天）`P3`

`hybrid_engine.py` 完整 8 步 + `WS /ws/sim` + asyncio 仿真循环 + `ws_client.js`（断线重连不重建场景对象）。

**完成标志**：降低泵转速 → 冷板温度上升 → 气侧温度场变暖，全链路可观察。

### 阶段五：仪表盘 + 控制面板（第 13–15 天）`P4`

`dashboard.js` + `liquid_diagram.js` + `controls.js` + Solver Status 条 + `docs/physics_assumptions.md`。

**完成标志**：`T_plate > cold_plate_max_c` 时 dashboard 告警触发；Solver Status 条正确显示状态。

### 阶段六：完善（第 16–17 天）

配置文件上传、错误处理、README、`docs/model_validation.md`。

---

## 验证清单

### 静态正确性

| 检验项 | 预期结果 |
|--------|---------|
| 气侧 ROM：服务器负载 +1 kW | `T_steady` 在下游传感器点相应升高 |
| 液侧水力：质量守恒 | 每个汇流节点 `Σ Q_in = Σ Q_out` |
| 冷板能量平衡 | `T_out = T_in + Q / (ṁ × cp)` 与 `solve_ivp` 一致 |
| 耦合功率守恒 | `q_liquid_actual + q_air = P_server` 对每台服务器成立 |
| PUE 合理范围 | 所有合理输入下 1.0 < PUE < 2.0 |

### 动态响应测试

| 场景 | 预期结果 |
|------|---------|
| 泵速下降 | mdot ↓ → 冷板温度 ↑ → q_liquid_actual ↓ → q_air ↑ |
| 精空设定值升高 | 气侧温度场整体上移 |
| 单台服务器负载阶跃 | 对应冷板温度先升，随后出水温度升高 |
| CDU 供水温度升高 | 冷板温度升，q_air 可能增加 |
| WebSocket 断线重连 | 前端自动恢复，不重复创建场景对象 |
| 求解失败 | 保留上一帧，推送 `solver_status.hydraulic = "fallback"` |
| 超过安全阈值 | dashboard alarm 面板触发，状态条显示 WARNING |
| speed_x 提高 | WS 推送节拍符合预期，前端无明显卡顿 |

### 性能

| 检验项 | 目标 |
|--------|------|
| WebSocket 节拍 | `speed_x=5, dt=30s` → 每 6 秒一帧 |
| WS 帧体积 | < 50 KB（仅温度数组 + 标量，无位置数据） |
| 3D 渲染性能 | 热成像 + 5000 点点云下 >30 FPS（1920×1080） |
