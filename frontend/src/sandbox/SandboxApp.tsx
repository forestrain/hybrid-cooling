/* ============================================================================
 * Hybrid Cooling Digital Twin Sandbox — root app.
 * Phase navigator morphs the product shell through Phases 1→6 of PLAN.md.
 * The simulation (engine.solve) makes controls drive the thermal field for
 * real, demonstrating the causal chain pump→mdot→q_liquid→q_air→air field.
 *
 * When the active phase has flags.ws, the live WS stream (SimSocket) is wired
 * alongside the local solve: the local solve always drives visuals instantly,
 * the socket drives the HUD's live dot, latency, clock and solver status when
 * connected, and everything stays fully usable offline.
 * ========================================================================== */
import React from "react";
import logo from "../assets/RedDotAI-Horizontal-Dark.svg";
import { Badge as ABadge, Button as AButton } from "../components/ds";
import { defaultControl, makePoints, solve } from "../lib/engine";
import type { Control, SimFrame, SolverStatus } from "../lib/types";
import { SimSocket } from "../lib/ws";
import { DatacenterScene } from "./Scene";
import { DataSourcesPanel } from "./DataPanel";
import { HUD, LiquidDiagram } from "./Hud";
import { LeftPanel } from "./LeftPanel";
import { RightPanel, type HistoryPoint } from "./RightPanel";
import type { Flags, Phase, SolverView, Viz } from "./types";

const F = (o: Partial<Flags>): Flags => Object.assign({
  geometry: false, air: false, thermo: false, loads: false, liquid: false,
  valve: false, coverage: false, slice: false, metrics: false, liquidReadout: false,
  alarms: false, statusbar: false, ws: false, diagram: false, diagramFull: false,
  upload: false, resilience: false,
}, o);

const PHASES: Phase[] = [
  { id: "1", tag: "P0", days: "Days 1–2", name: "Static 3D scene",
    blurb: "Rack geometry, labels and orbit-camera. Positions load once over REST; nothing thermal yet.",
    done: "3D datacenter renders with rack boxes + labels; orbit controls work; static point positions loaded via REST.",
    flags: F({ geometry: true }) },
  { id: "2", tag: "P1", days: "Days 3–4", name: "Air-side ROM (CFD-based)",
    blurb: "CFD-derived reduced-order air model. Server-load sliders recolor the in-browser point cloud + rack thermography — no positions re-fetched.",
    done: "Changing a server load slider updates 3D point-cloud colors without re-fetching positions. Labeled “Synthetic CFD-like baseline”.",
    flags: F({ geometry: true, air: true, thermo: true, loads: true, slice: true, statusbar: true }) },
  { id: "3A", tag: "P2", days: "Days 5–6", name: "Liquid minimal closed loop",
    blurb: "Single pump + CDU + parallel cold plates. compute_heat_removal() gives q_liquid = min(target, capacity). Liquid loop schematic appears.",
    done: "Server-load change drives cold-plate temp + CDU return temp; q_liquid_actual = min(target, capacity) behaves correctly.",
    flags: F({ geometry: true, air: true, thermo: true, loads: true, liquid: true, coverage: true, slice: true, statusbar: true, liquidReadout: true, diagram: true }) },
  { id: "3B", tag: "P5", days: "Days 7–9", name: "Full hydraulic network",
    blurb: "NetworkX topology + Darcy-Weisbach + Newton solve. Valve control + per-plate flow rates exposed in the network schematic.",
    done: "pytest test_liquid_hydraulics passes — mass conservation at every junction; pressure drop matches Darcy-Weisbach hand calc.",
    flags: F({ geometry: true, air: true, thermo: true, loads: true, liquid: true, valve: true, coverage: true, slice: true, statusbar: true, liquidReadout: true, diagram: true, diagramFull: true }) },
  { id: "4", tag: "P3", days: "Days 10–12", name: "Weak coupling + WebSocket",
    blurb: "Full 8-step engine over a live WS stream. Reduce pump RPM → plate temp rises → air field warms proportionally. Reconnect re-fetches static data only.",
    done: "Browser receives sim_frame at cadence; reducing pump RPM raises plate temp and warms the air field proportionally.",
    flags: F({ geometry: true, air: true, thermo: true, loads: true, liquid: true, valve: true, coverage: true, slice: true, statusbar: true, liquidReadout: true, diagram: true, diagramFull: true, ws: true }) },
  { id: "5", tag: "P4", days: "Days 13–15", name: "Dashboard + controls + solver status",
    blurb: "PUE/WUE gauges, heat-split, cooling margin, rolling chart and the safety-limit alarm panel. Full control surface live.",
    done: "Changing pump RPM moves CDU ΔT in the dashboard; alarm fires when T_plate > cold_plate_max_c from safety_limits.",
    flags: F({ geometry: true, air: true, thermo: true, loads: true, liquid: true, valve: true, coverage: true, slice: true, statusbar: true, metrics: true, alarms: true, diagram: true, diagramFull: true, ws: true }) },
  { id: "6", tag: "P6", days: "Days 16–17", name: "Polish & resilience",
    blurb: "Config upload, point-cloud stride, and graceful solver-failure fallback (last frame preserved, status → “fallback”).",
    done: "Config upload works; solver convergence failure → fallback + solver_status.hydraulic = “fallback”; README quickstart shipped.",
    flags: F({ geometry: true, air: true, thermo: true, loads: true, liquid: true, valve: true, coverage: true, slice: true, statusbar: true, metrics: true, alarms: true, diagram: true, diagramFull: true, ws: true, upload: true, resilience: true }) },
];

interface PhaseNavProps {
  phase: Phase;
  setPhase: (p: Phase) => void;
}

function PhaseNav({ phase, setPhase }: PhaseNavProps) {
  return (
    <div style={{ display: "flex", gap: 3, padding: 3, background: "var(--surface-sunken)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)" }}>
      {PHASES.map((p) => {
        const on = p.id === phase.id;
        return (
          <button key={p.id} onClick={() => setPhase(p)}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 30, padding: "0 11px",
              border: `1px solid ${on ? "var(--border)" : "transparent"}`, borderRadius: "var(--radius-md)",
              background: on ? "var(--surface)" : "transparent", boxShadow: on ? "var(--shadow-sm)" : "none",
              cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: "0.75rem", fontWeight: on ? 700 : 500,
              color: on ? "var(--text)" : "var(--text-secondary)", whiteSpace: "nowrap" }}>
            <span>Phase {p.id}</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.5625rem", fontWeight: 700, padding: "1px 4px", borderRadius: 4,
              background: on ? "var(--primary-soft-12)" : "transparent", color: on ? "var(--primary)" : "var(--text-tertiary)" }}>{p.tag}</span>
          </button>
        );
      })}
    </div>
  );
}

export function SandboxApp() {
  const [phase, setPhase] = React.useState<Phase>(PHASES[5]);   // land on Phase 5 (full product)
  const flags = phase.flags;
  const [control, setControl] = React.useState<Control>(defaultControl);
  const [viz, setViz] = React.useState<Viz>({ geometry: true, air: true, slice: false, liquid: true, thermo: true });
  const [selected, setSelected] = React.useState<string | null>(null);
  const [hovered, setHovered] = React.useState<string | null>(null);
  const [running, setRunning] = React.useState(false);
  const [speed, setSpeed] = React.useState(5);
  const [clock, setClock] = React.useState(360);
  const [history, setHistory] = React.useState<HistoryPoint[]>([]);
  const [latency, setLatency] = React.useState(118);
  const [wsLive, setWsLive] = React.useState(false);
  const [diagramOpen, setDiagramOpen] = React.useState(true);
  const [forceFail, setForceFail] = React.useState(false);
  const [dataOpen, setDataOpen] = React.useState(false);
  const points = React.useMemo(() => makePoints(460), []);

  const state = React.useMemo(() => solve(control), [control]);

  // Latest streamed frame (drives HUD clock / solver status while connected).
  const [frame, setFrame] = React.useState<SimFrame | null>(null);
  const socketRef = React.useRef<SimSocket | null>(null);

  // keep a live ref to the current control so reconnects/handlers resend it
  const controlRef = React.useRef(control);
  controlRef.current = control;

  // ---- WebSocket lifecycle: open on play+ws, close on pause/unmount -------
  React.useEffect(() => {
    if (!running || !flags.ws) {
      socketRef.current?.close();
      socketRef.current = null;
      setWsLive(false);
      setFrame(null);
      return;
    }
    const sock = new SimSocket(
      (f) => setFrame(f),
      (live, lat) => { setWsLive(live); if (live) setLatency(lat); },
    );
    socketRef.current = sock;
    sock.connect();
    sock.send({ type: "set_running", running: true });
    sock.send({ type: "set_speed", speed_x: speed });
    sock.send({ type: "set_control", control: controlRef.current });
    sock.send({ type: "set_fault", force_fail: forceFail });
    return () => {
      sock.send({ type: "set_running", running: false });
      sock.close();
      socketRef.current = null;
      setWsLive(false);
      setFrame(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, flags.ws]);

  // push control changes to the backend while streaming
  React.useEffect(() => {
    if (socketRef.current && running && flags.ws) socketRef.current.send({ type: "set_control", control });
  }, [control, running, flags.ws]);

  // push speed changes to the backend while streaming
  React.useEffect(() => {
    if (socketRef.current && running && flags.ws) socketRef.current.send({ type: "set_speed", speed_x: speed });
  }, [speed, running, flags.ws]);

  // push fault toggle to the backend while streaming
  React.useEffect(() => {
    if (socketRef.current && running && flags.ws) socketRef.current.send({ type: "set_fault", force_fail: forceFail });
  }, [forceFail, running, flags.ws]);

  // advance the HUD clock from incoming frames while streaming
  React.useEffect(() => {
    if (frame && wsLive) setClock(frame.t_s);
  }, [frame, wsLive]);

  // local sim loop — clock + history; used always, latency only when offline
  React.useEffect(() => {
    if (!running) { if (!flags.ws) setWsLive(false); return; }
    const streaming = wsLive && flags.ws;
    const id = setInterval(() => {
      if (!streaming) setClock((c) => c + 30 * (speed / 5));
      setHistory((h) => [...h, { tMaxAir: state.metrics.tMaxAir, plateMax: state.metrics.plateMax }].slice(-60));
      if (!streaming) setLatency(105 + Math.round(Math.random() * 40));
    }, 1200 / (speed / 5));
    return () => clearInterval(id);
  }, [running, speed, state, flags.ws, wsLive]);

  // effective viz gated by phase
  const sceneFlags = {
    air: flags.air && viz.air,
    thermo: flags.thermo && viz.thermo,
    liquid: flags.liquid && viz.liquid,
    slice: flags.air && viz.slice,
  };

  // local computed solver status
  const localSolver: SolverView = {
    hydraulic: forceFail ? "fallback" : (flags.liquid ? "converged" : "idle"),
    thermal: flags.liquid ? "ok" : "idle",
    air: flags.air ? "ok" : "idle",
  };

  // when streaming, prefer the frame's solver_status (mapped to the HUD shape)
  const streaming = wsLive && flags.ws && !!frame;
  const mapStatus = (ss: SolverStatus): SolverView => ({
    hydraulic: ss.hydraulic,
    thermal: ss.thermal_ode,
    air: ss.air_rom,
  });
  const solver: SolverView = streaming && frame ? mapStatus(frame.solver_status) : localSolver;

  const reset = () => {
    setControl(defaultControl()); setClock(360); setHistory([]); setSelected(null); setForceFail(false);
    socketRef.current?.send({ type: "reset" });
  };

  const onStep = () => {
    setClock((c) => c + 30);
    setHistory((h) => [...h, { tMaxAir: state.metrics.tMaxAir, plateMax: state.metrics.plateMax }].slice(-60));
    socketRef.current?.send({ type: "step" });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "var(--bg)" }}>
      {/* Top bar */}
      <header style={{ flex: "0 0 auto", height: 58, display: "flex", alignItems: "center", gap: 20, padding: "0 16px", borderBottom: "1px solid var(--border)", background: "var(--surface)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flex: "0 0 auto" }}>
          <img src={logo} alt="Red Dot AI" style={{ height: 24 }} />
          <div style={{ borderLeft: "1px solid var(--border)", paddingLeft: 14, lineHeight: 1.2 }}>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 700, color: "var(--text)", whiteSpace: "nowrap" }}>Hybrid Cooling Digital Twin Sandbox</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-tertiary)" }}>混合冷却数字孪生沙盒 · hybrid_cooling</div>
          </div>
        </div>
        <div style={{ marginLeft: "auto" }}><PhaseNav phase={phase} setPhase={setPhase} /></div>
        <AButton variant="secondary" size="sm" iconLeft={<span>▦</span>} onClick={() => setDataOpen(true)}>Data sources</AButton>
      </header>

      {/* Phase note banner */}
      <div style={{ flex: "0 0 auto", display: "flex", alignItems: "center", gap: 14, padding: "9px 16px", borderBottom: "1px solid var(--border)", background: "var(--surface-sunken)" }}>
        <ABadge tone="primary" dot={false}>Phase {phase.id} · {phase.tag}</ABadge>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 700, color: "var(--text)", flex: "0 0 auto", whiteSpace: "nowrap" }}>{phase.name}</span>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{phase.blurb}</span>
        <span style={{ marginLeft: "auto", flex: "0 0 auto", fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-tertiary)" }}>{phase.days}</span>
        {flags.resilience && (
          <AButton variant={forceFail ? "danger" : "ghost"} size="sm" onClick={() => setForceFail((f) => !f)}>{forceFail ? "Clear fault" : "Inject solver fault"}</AButton>
        )}
      </div>

      {/* Body: 3-panel */}
      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        <LeftPanel control={control} setControl={setControl} flags={flags} viz={viz} setViz={setViz} selected={selected} phase={phase} state={state} />

        {/* Center: viewport + HUD */}
        <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, position: "relative", overflow: "hidden" }}>
          <div style={{ flex: 1, position: "relative", minHeight: 0, background: "#020304" }}>
            {viz.geometry && (
              <DatacenterScene state={state} control={control} points={points} flags={sceneFlags}
                selected={selected} hovered={hovered} onSelect={setSelected} onHover={setHovered} />
            )}
            {/* viewport overlays */}
            {flags.air && (
              <div style={{ position: "absolute", top: 12, left: 12, display: "flex", gap: 8, alignItems: "center" }}>
                <ABadge tone="info" dot={false} size="sm">Air ROM</ABadge>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-tertiary)", background: "rgba(2,3,4,0.6)", padding: "3px 7px", borderRadius: 5, border: "1px solid var(--border)" }}>Synthetic CFD-like baseline</span>
              </div>
            )}
            {/* thermal legend */}
            {sceneFlags.air && (
              <div style={{ position: "absolute", top: 12, right: 12, background: "rgba(2,3,4,0.6)", border: "1px solid var(--border)", borderRadius: 6, padding: "6px 8px" }}>
                <div style={{ width: 120, height: 8, borderRadius: 4, background: "linear-gradient(90deg,#2c3c96,#1e8cd2,#2abeaf,#78c85a,#f0c33c,#ef783a,#d42128)" }} />
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 3 }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-tertiary)" }}>16°</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-tertiary)" }}>42°C</span>
                </div>
              </div>
            )}
            {!viz.geometry && (
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--text-tertiary)" }}>Geometry hidden</div>
            )}
            {/* selected rack tag */}
            {selected && (
              <div style={{ position: "absolute", bottom: 12, right: 12, background: "var(--surface)", border: "1px solid var(--primary)", borderRadius: 8, padding: "8px 12px", boxShadow: "var(--shadow-md)" }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, color: "var(--primary)" }}>{selected}</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", marginTop: 2 }}>
                  load {Math.round(control.loads[selected] * 100)}% · q_air {(state.rackOut[selected].qAir / 1000).toFixed(1)}kW
                  {flags.liquid && ` · plate ${state.rackOut[selected].tPlate.toFixed(0)}°C`}
                </div>
              </div>
            )}
            {flags.diagram && viz.liquid && diagramOpen && (
              <LiquidDiagram state={state} control={control} full={flags.diagramFull} onClose={() => setDiagramOpen(false)} />
            )}
          </div>
          <HUD running={running} onToggle={() => setRunning((r) => !r)}
            onStep={onStep}
            onReset={reset} speed={speed} setSpeed={setSpeed} clock={clock}
            solver={solver} flags={flags} latency={latency} wsLive={wsLive} />
        </main>

        <RightPanel state={state} history={history} flags={flags} />
      </div>

      {dataOpen && (
        <DataSourcesPanel phase={phase} hall="2 rows × 4 racks · 8U each · 1 CDU · 1 CRAC"
          onClose={() => setDataOpen(false)}
          onShowDiagram={() => { setDiagramOpen(true); setDataOpen(false); }} />
      )}
    </div>
  );
}
