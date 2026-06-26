/* ============================================================================
 * Bottom HUD (playback + speed + sim clock), solver status bar, and the
 * floating 2D liquid-loop diagram (CDU → manifold → cold plates → return).
 * ========================================================================== */
import React from "react";
import { Button as HButton } from "../components/ds";
import { RACKS, tempColor as hcTempColor } from "../lib/engine";
import type { Control, SolveResult } from "../lib/types";
import type { Flags, SolverView } from "./types";

export function fmtClock(s: number): string {
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

type ChipStatus = "converged" | "ok" | "warning" | "fallback" | "failed" | "idle";

interface StatusChipProps {
  label: string;
  status: string;
}

function StatusChip({ label, status }: StatusChipProps) {
  const map: Record<ChipStatus, { c: string; t: string }> = {
    converged: { c: "var(--success)", t: "Converged" }, ok: { c: "var(--success)", t: "OK" },
    warning: { c: "var(--warning)", t: "Warning" }, fallback: { c: "var(--warning)", t: "Fallback" },
    failed: { c: "var(--error)", t: "Failed" }, idle: { c: "var(--text-tertiary)", t: "Idle" },
  };
  const s = map[status as ChipStatus] || map.idle;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.6875rem", color: "var(--text-tertiary)" }}>{label}</span>
      <span style={{ width: 6, height: 6, borderRadius: 999, background: s.c }} />
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6875rem", fontWeight: 600, color: "var(--text-secondary)" }}>{s.t}</span>
    </span>
  );
}

interface HUDProps {
  running: boolean;
  onToggle: () => void;
  onStep: () => void;
  onReset: () => void;
  speed: number;
  setSpeed: (sp: number) => void;
  clock: number;
  solver: SolverView;
  flags: Flags;
  latency: number;
  wsLive: boolean;
}

export function HUD({ running, onToggle, onStep, onReset, speed, setSpeed, clock, solver, flags, latency, wsLive }: HUDProps) {
  return (
    <div style={{ flex: "0 0 auto", borderTop: "1px solid var(--border)", background: "var(--surface)" }}>
      {/* playback row */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "9px 16px" }}>
        <div style={{ display: "flex", gap: 6 }}>
          <HButton variant={running ? "secondary" : "primary"} size="sm" onClick={onToggle}>{running ? "⏸ Pause" : "▶ Play"}</HButton>
          <HButton variant="secondary" size="sm" onClick={onStep}>⏭ Step</HButton>
          <HButton variant="ghost" size="sm" onClick={onReset}>↺ Reset</HButton>
        </div>
        <div style={{ display: "flex", gap: 4, marginLeft: 4 }}>
          {[1, 5, 10].map((sp) => (
            <button key={sp} onClick={() => setSpeed(sp)}
              style={{ height: 28, padding: "0 10px", borderRadius: 6, cursor: "pointer",
                border: `1px solid ${speed === sp ? "var(--primary)" : "var(--border)"}`,
                background: speed === sp ? "var(--primary-soft-12)" : "transparent",
                fontFamily: "var(--font-mono)", fontSize: "0.75rem", fontWeight: 600,
                color: speed === sp ? "var(--primary)" : "var(--text-secondary)" }}>{sp}×</button>
          ))}
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.6875rem", color: "var(--text-tertiary)" }}>Sim time</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.9375rem", fontWeight: 700, color: "var(--text)" }}>{fmtClock(clock)}</span>
        </div>
      </div>
      {/* solver status bar */}
      {flags.statusbar && (
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "7px 16px", borderTop: "1px solid var(--divider)", background: "var(--surface-sunken)", flexWrap: "wrap" }}>
          {flags.liquid && <StatusChip label="Hydraulic" status={solver.hydraulic} />}
          {flags.liquid && <StatusChip label="Thermal ODE" status={solver.thermal} />}
          {flags.air && <StatusChip label="Air ROM" status={solver.air} />}
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16 }}>
            {flags.ws && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 6, height: 6, borderRadius: 999, background: wsLive ? "var(--success)" : "var(--text-tertiary)", animation: wsLive ? "hcBlink 1.4s ease-in-out infinite" : "none" }} />
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6875rem", color: "var(--text-secondary)" }}>WS {wsLive ? "live" : "idle"}</span>
              </span>
            )}
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6875rem", color: "var(--text-secondary)" }}>{speed.toFixed(1)}×</span>
            {flags.ws && <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6875rem", color: "var(--text-secondary)" }}>{latency}ms</span>}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---- 2D liquid loop diagram (floating) ---------------------------------- */
interface ValveProps {
  cx: number;
  cy: number;
  open: number;
  vertical?: boolean;
}

function Valve({ cx, cy, open, vertical }: ValveProps) {
  // bowtie isolation-valve symbol; fades + outlines when throttled
  const s = 5;
  const pts = vertical
    ? `${cx - s},${cy - s} ${cx + s},${cy - s} ${cx - s},${cy + s} ${cx + s},${cy + s}`
    : `${cx - s},${cy - s} ${cx - s},${cy + s} ${cx + s},${cy - s} ${cx + s},${cy + s}`;
  const col = open > 0.85 ? "var(--viz-cool)" : open > 0.4 ? "var(--viz-warn)" : "var(--viz-crit)";
  return <polygon points={pts} fill={open > 0.15 ? col : "none"} stroke={col} strokeWidth="1" opacity={0.4 + open * 0.6} />;
}

interface LiquidDiagramProps {
  state: SolveResult;
  control: Control;
  full: boolean;
  onClose: () => void;
}

export function LiquidDiagram({ state, control, full, onClose }: LiquidDiagramProps) {
  const racks = RACKS;
  const [mode, setMode] = React.useState<"loop" | "pid">("loop");   // "loop" | "pid"
  const m = state.metrics;
  const pid = mode === "pid";
  const W = pid ? 384 : 352;
  const plateTop = 60, plateGap = 18;
  const plateBot = plateTop + (racks.length - 1) * plateGap;
  const cduY = plateBot + 26;                        // CDU heat-exchanger band
  const primY = cduY + 50;                           // primary loop band
  const H = pid ? primY + 56 : cduY + 34;
  const supX = 38, retX = W - 38;
  const plateY = (i: number) => plateTop + i * plateGap;
  const supCol = hcTempColor(m.cduSupply), retCol = hcTempColor(m.cduReturn);

  const Seg = ({ id, label }: { id: "loop" | "pid"; label: string }) => (
    <button onClick={() => setMode(id)} style={{
      height: 20, padding: "0 8px", borderRadius: 5, cursor: "pointer",
      border: `1px solid ${mode === id ? "var(--primary)" : "transparent"}`,
      background: mode === id ? "var(--primary-soft-12)" : "transparent",
      fontFamily: "var(--font-sans)", fontSize: "0.625rem", fontWeight: 700,
      color: mode === id ? "var(--primary)" : "var(--text-tertiary)" }}>{label}</button>
  );

  return (
    <div style={{ position: "absolute", left: 16, bottom: 16, width: W, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-overlay)", overflow: "hidden", zIndex: 5 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px 8px 12px", borderBottom: "1px solid var(--border)" }}>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--text-secondary)", whiteSpace: "nowrap" }}>Liquid loop</span>
        <div style={{ display: "flex", gap: 2, marginLeft: "auto", padding: 2, background: "var(--surface-sunken)", borderRadius: 6 }}>
          <Seg id="loop" label="Secondary" />
          <Seg id="pid" label="P&ID" />
        </div>
        <span onClick={onClose} style={{ cursor: "pointer", color: "var(--text-tertiary)", fontSize: 14, lineHeight: 1, marginLeft: 4 }}>✕</span>
      </div>
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        {/* zone label — secondary */}
        <text x={12} y={plateTop - 24} fontFamily="var(--font-sans)" fontSize="8" fontWeight="700" letterSpacing="0.08em" fill="var(--text-tertiary)">SECONDARY · TCS LOOP</text>

        {/* secondary supply / return risers */}
        <line x1={supX} y1={plateTop - 12} x2={supX} y2={cduY} stroke={supCol} strokeWidth="4" />
        <line x1={retX} y1={plateTop - 12} x2={retX} y2={cduY} stroke={retCol} strokeWidth="4" />
        <text x={supX} y={plateTop - 18} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="8" fill="var(--viz-cool)">SUP {m.cduSupply.toFixed(0)}°</text>
        <text x={retX} y={plateTop - 18} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="8" fill="var(--viz-hot)">RET {m.cduReturn.toFixed(0)}°</text>

        {/* secondary pump */}
        <circle cx={supX} cy={plateTop - 12} r="7" fill="var(--surface)" stroke="var(--viz-liquid)" strokeWidth="1.5" />
        <text x={supX} y={plateTop - 9} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="8" fill="var(--viz-liquid)">P</text>
        <text x={supX + 13} y={plateTop - 9} fontFamily="var(--font-mono)" fontSize="7" fill="var(--text-tertiary)">{Math.round(control.pump * 100)}%</text>

        {/* cold-plate branches with per-branch valves */}
        {racks.map((r, i) => {
          const y = plateY(i);
          const o = state.rackOut[r.id];
          const col = hcTempColor(o.tPlate);
          const vOpen = o.valve ?? 1;
          return (
            <g key={r.id}>
              {/* supply leg + valve */}
              <line x1={supX} y1={y} x2={supX + 64} y2={y} stroke={supCol} strokeWidth="2" opacity={0.35 + vOpen * 0.65} />
              {full && <Valve cx={supX + 30} cy={y} open={vOpen} />}
              {/* cold plate */}
              <rect x={supX + 64} y={y - 6} width="52" height="12" rx="2" fill={col} stroke="rgba(0,0,0,0.3)" strokeWidth="0.5" />
              <text x={supX + 90} y={y + 3} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="7" fontWeight="700" fill="#000">{r.id}</text>
              {/* return leg */}
              <line x1={supX + 116} y1={y} x2={retX} y2={y} stroke={col} strokeWidth="2" opacity="0.8" />
              <text x={retX - 4} y={y - 4} textAnchor="end" fontFamily="var(--font-mono)" fontSize="6.5" fill="var(--text-tertiary)">{(o.mdot * 1000).toFixed(0)}g/s</text>
              {full && <text x={supX + 30} y={y - 6} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="6" fill="var(--text-tertiary)">{Math.round(vOpen * 100)}%</text>}
            </g>
          );
        })}

        {/* CDU / heat exchanger */}
        <rect x={supX - 12} y={cduY} width={retX - supX + 24} height="20" rx="3" fill="#0e1b2a" stroke="var(--viz-liquid)" strokeWidth="1.2" />
        {pid && [0, 1, 2, 3].map((k) => (
          <line key={k} x1={supX - 6 + k * 18} y1={cduY + 2} x2={supX + 6 + k * 18} y2={cduY + 18} stroke="var(--viz-liquid)" strokeWidth="0.8" opacity="0.5" />
        ))}
        <text x={W / 2} y={cduY + 13} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="8.5" fill="var(--viz-liquid)">CDU-1 {pid ? "/ HX" : ""} · ΔT {m.cduDeltaT.toFixed(1)}K</text>

        {/* PRIMARY side (P&ID only) */}
        {pid && (
          <g>
            <text x={12} y={cduY + 36} fontFamily="var(--font-sans)" fontSize="8" fontWeight="700" letterSpacing="0.08em" fill="var(--text-tertiary)">PRIMARY · FACILITY WATER</text>
            {/* primary supply/return drops from CDU underside */}
            <line x1={supX + 26} y1={cduY + 20} x2={supX + 26} y2={primY} stroke="var(--viz-cool)" strokeWidth="3" />
            <line x1={retX - 26} y1={cduY + 20} x2={retX - 26} y2={primY} stroke="var(--viz-warn)" strokeWidth="3" />
            {/* primary horizontal main to chiller */}
            <line x1={supX + 26} y1={primY} x2={W / 2 - 34} y2={primY} stroke="var(--viz-cool)" strokeWidth="3" />
            <line x1={retX - 26} y1={primY} x2={W / 2 + 34} y2={primY} stroke="var(--viz-warn)" strokeWidth="3" />
            {/* primary pump + valve */}
            <circle cx={supX + 26} cy={primY} r="6" fill="var(--surface)" stroke="var(--viz-liquid)" strokeWidth="1.3" />
            <text x={supX + 26} y={primY + 2.5} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="7" fill="var(--viz-liquid)">P</text>
            {/* chiller / cooling tower block */}
            <rect x={W / 2 - 34} y={primY - 14} width="68" height="28" rx="4" fill="#0c1722" stroke="var(--viz-cool)" strokeWidth="1.2" />
            <text x={W / 2} y={primY - 2} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="7.5" fill="var(--viz-cool)">CHILLER</text>
            <text x={W / 2} y={primY + 8} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="6.5" fill="var(--text-tertiary)">FWS {(m.cduSupply - 4).toFixed(0)}° / FWR {(m.cduReturn - 6).toFixed(0)}°</text>
            <text x={supX + 30} y={cduY + 36} fontFamily="var(--font-mono)" fontSize="6.5" fill="var(--viz-cool)">FWS</text>
            <text x={retX - 44} y={cduY + 36} fontFamily="var(--font-mono)" fontSize="6.5" fill="var(--viz-warn)">FWR</text>
          </g>
        )}
      </svg>
    </div>
  );
}
