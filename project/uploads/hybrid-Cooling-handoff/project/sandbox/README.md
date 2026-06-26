# UI Kit — Hybrid Cooling Digital Twin Sandbox

Interactive prototype of the **Hybrid Cooling Digital Twin Sandbox** (混合冷却数字孪生沙盒,
code name `hybrid_cooling`) — the real-time 3D digital twin for hybrid air + liquid
datacenter cooling described in `uploads/PLAN-0864e805.md`.

This is the **product interaction design + per-phase prototype** in one document. A
**phase navigator** (top right) morphs the same product shell through all six build
phases of the plan; the interface reveals/enables features to match each phase's
"Done when" milestone.

## Run

Open `index.html` (dark mode — the product default). Designed at **1440×860**; it has a
1280px min-width and scrolls horizontally below that.

## What's faithful to the plan

- **3-panel layout** exactly per PLAN.md: left controls (280px) · 3D viewport (flex) ·
  right dashboard (300px), with a bottom HUD (playback ▶⏸⏭↺, speed 1×/5×/10×, sim clock)
  and the **solver status bar** (`Hydraulic · Thermal ODE · Air ROM · WS · latency`).
- **Live weak-coupling simulation** (`sim.js`) — controls drive the thermal field for
  real, demonstrating the plan's causal chain:
  `pump rpm ↓ → mdot ↓ → cold-plate capacity ↓ → q_liquid ↓ → q_air ↑ → air field ↑ →
  hotspot risk ↑`. `q_liquid_actual = min(q_target, capacity)` is the weak-coupling core.
- **3D viewport** — SVG isometric stand-in for the Three.js scene: 2×4 racks with
  thermography front faces, an air-temperature point cloud recolored in-browser from a
  thermal colormap (labeled *Synthetic CFD-like baseline* per Phase 2), an axis slice
  plane, CRAC + CDU markers, and click-to-select rack detail.
- **Dashboard** — PUE/WUE gauges (full COP PUE model), liquid/air **heat-split** bar,
  CDU ΔT, cooling margin, supply/return temps, rolling 10-min chart, and the
  **safety-limit alarm panel** (B-03 ships as a deliberate hotspot).
- **2D liquid loop diagram → P&ID** — floating panel with two views:
  - **Secondary** — the TCS loop: pump → supply manifold → per-branch balancing
    **valves** → cold plates → return manifold, temperature-color-coded with per-plate
    flow (g/s) and valve opening (%).
  - **P&ID** — adds the **primary (facility-water) side** across the CDU heat
    exchanger: FWS/FWR to a chiller block, mirroring the `liquid_topology` graph.
- **Per-branch valves** — each rack's cold-plate branch has its own balancing valve
  (`valve_id`), set in the rack-detail panel on click, with a master "all valves"
  control in the Liquid loop group. Throttling a branch cuts its flow → plate heats →
  residual air load rises, exactly as the hydraulic network behaves.
- **Data sources panel** (top bar) — makes the **load-once** inputs explicit: the DC
  hall **floor plan** (`geometry` → `GET /api/geometry/scene`), air point positions, and
  the **CDU primary/secondary P&ID** (`liquid_topology` → `GET /api/liquid/topology`),
  plus config replacement (`POST /api/config/upload`).

## Phases

| Phase | Priority | Milestone shown |
|------|----------|-----------------|
| 1 | P0 | Static 3D scene — geometry + labels, no thermal |
| 2 | P1 | Air-side ROM — load sliders recolor the point cloud + thermography |
| 3A | P2 | Liquid minimal loop — pump/CDU controls, coupling preview, loop schematic |
| 3B | P5 | Full hydraulic network — valve control, per-plate flows |
| 4 | P3 | Weak coupling + WebSocket — live stream, WS status + latency |
| 5 | P4 | Dashboard + controls + solver status + alarms (full product) |
| 6 | P6 | Polish — config upload + solver-failure fallback (try "Inject solver fault") |

## Files

- `index.html` — shell: dark theme, fonts, bundle, range-slider styling, mounts.
- `sim.js` — `window.HybridSim`: control state, steady-state `solve()`, thermal colormap,
  air point cloud, safety limits. The front-end stand-in for `HybridCoolingEngine`.
- `scene.jsx` — `DatacenterScene` + `RackBox` (SVG isometric viewport).
- `controls.jsx` — `LeftPanel` + branded `Slider` / `Toggle` / `Section`.
- `dashboard.jsx` — `RightPanel` + `Gauge` / `SplitBar` / `RollingChart` / alarm panel.
- `hud.jsx` — `HUD` (playback + solver status bar) + `LiquidDiagram` (Secondary/P&ID).
- `datapanel.jsx` — `DataSourcesPanel`: floor-plan / point-cloud / P&ID load-once inputs.
- `app.jsx` — phase configs, `PhaseNav`, product shell, simulation loop wiring.

## Design-system parts used

`Button` (playback / actions), `Badge` (phase tags, status, alarms), color +
**telemetry** (`--viz-*`) tokens, type and radius tokens. The thermal colormap runs
cold indigo → hot **Red Dot** (#d42128), tying the data viz back to the brand mark.

> **Note:** this is a cosmetic + interaction recreation for design review. The physics is
> a simplified front-end stand-in (not the Python `solve_ivp` / Newton solver), tuned to
> reproduce the correct *directional* responses, not validated engineering values.
