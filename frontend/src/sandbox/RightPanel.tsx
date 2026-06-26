/* ============================================================================
 * Right dashboard panel — PUE/WUE gauges, supply/return/CDU ΔT, liquid/air
 * split bar, cooling margin, rolling history chart, alarm panel.
 * ========================================================================== */
import React from "react";
import { Badge as DBadge } from "../components/ds";
import type { SolveResult } from "../lib/types";
import type { Flags } from "./types";

export interface HistoryPoint {
  tMaxAir: number;
  plateMax: number;
}

interface GaugeProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  color?: string;
}

function Gauge({ label, value, min, max, unit, color = "var(--primary)" }: GaugeProps) {
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const R = 30, C = 2 * Math.PI * R, arc = C * 0.75;
  const dash = arc * pct;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      <svg width="84" height="64" viewBox="0 0 84 64">
        <g transform="rotate(135 42 38)">
          <circle cx="42" cy="38" r={R} fill="none" stroke="var(--surface-sunken)" strokeWidth="7"
            strokeDasharray={`${arc} ${C}`} strokeLinecap="round" />
          <circle cx="42" cy="38" r={R} fill="none" stroke={color} strokeWidth="7"
            strokeDasharray={`${dash} ${C}`} strokeLinecap="round"
            style={{ transition: "stroke-dasharray 0.4s var(--ease-out)" }} />
        </g>
        <text x="42" y="40" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="17" fontWeight="700" fill="var(--text)">{value.toFixed(2)}</text>
        <text x="42" y="53" textAnchor="middle" fontFamily="var(--font-sans)" fontSize="8" fill="var(--text-tertiary)">{unit}</text>
      </svg>
      <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>{label}</span>
    </div>
  );
}

type MetricTone = "warn" | "error" | "ok" | null | undefined;

interface MetricRowProps {
  k: string;
  v: string;
  unit: string;
  tone?: MetricTone;
}

function MetricRow({ k, v, unit, tone }: MetricRowProps) {
  const col = tone === "warn" ? "var(--warning-fg)" : tone === "error" ? "var(--error-fg)" : tone === "ok" ? "var(--success-fg)" : "var(--text)";
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "5px 0" }}>
      <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{k}</span>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.8125rem", fontWeight: 600, color: col }}>{v}<span style={{ color: "var(--text-tertiary)", marginLeft: 3, fontWeight: 400 }}>{unit}</span></span>
    </div>
  );
}

interface SplitBarProps {
  liquid: number;
  air: number;
}

function SplitBar({ liquid, air }: SplitBarProps) {
  const lp = (liquid / (liquid + air)) * 100;
  return (
    <div style={{ marginTop: 4 }}>
      <div style={{ display: "flex", height: 22, borderRadius: 6, overflow: "hidden", border: "1px solid var(--border)" }}>
        <div style={{ width: `${lp}%`, background: "var(--viz-liquid)", transition: "width 0.4s var(--ease-out)", display: "flex", alignItems: "center", paddingLeft: 8 }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.625rem", fontWeight: 700, color: "#fff" }}>{Math.round(lp)}%</span>
        </div>
        <div style={{ flex: 1, background: "var(--viz-air)", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 8 }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.625rem", fontWeight: 700, color: "#fff" }}>{Math.round(100 - lp)}%</span>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontFamily: "var(--font-sans)", fontSize: "0.625rem", color: "var(--text-secondary)" }}><span style={{ width: 8, height: 8, borderRadius: 2, background: "var(--viz-liquid)" }} />Liquid</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontFamily: "var(--font-sans)", fontSize: "0.625rem", color: "var(--text-secondary)" }}><span style={{ width: 8, height: 8, borderRadius: 2, background: "var(--viz-air)" }} />Air residual</span>
      </div>
    </div>
  );
}

interface RollingChartProps {
  history: HistoryPoint[];
}

function RollingChart({ history }: RollingChartProps) {
  const W = 268, H = 70, pad = 4;
  if (history.length < 2) return <div style={{ height: H, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-sans)", fontSize: "0.6875rem", color: "var(--text-tertiary)" }}>Collecting…</div>;
  const series: { key: keyof HistoryPoint; color: string }[] = [
    { key: "tMaxAir", color: "var(--viz-crit)" },
    { key: "plateMax", color: "var(--viz-liquid)" },
  ];
  const all = history.flatMap((h) => [h.tMaxAir, h.plateMax]);
  const min = Math.min(...all) - 1, max = Math.max(...all) + 1, range = max - min || 1;
  const x = (i: number) => pad + (i / (history.length - 1)) * (W - pad * 2);
  const y = (v: number) => pad + (1 - (v - min) / range) * (H - pad * 2);
  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      {[0.5].map((g) => <line key={g} x1={pad} x2={W - pad} y1={pad + g * (H - pad * 2)} y2={pad + g * (H - pad * 2)} stroke="var(--divider)" strokeWidth="0.5" />)}
      {series.map((s) => (
        <polyline key={s.key} fill="none" stroke={s.color} strokeWidth="1.6" strokeLinejoin="round"
          points={history.map((h, i) => `${x(i)},${y(h[s.key])}`).join(" ")} />
      ))}
    </svg>
  );
}

interface RightPanelProps {
  state: SolveResult;
  history: HistoryPoint[];
  flags: Flags;
}

export function RightPanel({ state, history, flags }: RightPanelProps) {
  const m = state.metrics;
  const alarms = state.alarms;
  return (
    <aside style={{ width: 300, flex: "0 0 300px", background: "var(--surface)", borderLeft: "1px solid var(--border)", padding: "16px 16px 24px", overflowY: "auto", boxSizing: "border-box" }}>
      <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.8125rem", fontWeight: 700, color: "var(--text)", marginBottom: 16 }}>Live metrics</div>

      {flags.metrics ? (
        <React.Fragment>
          <div style={{ display: "flex", justifyContent: "space-around", marginBottom: 18 }}>
            <Gauge label="PUE" value={m.pue} min={1} max={2} unit="ratio" color="var(--primary)" />
            <Gauge label="WUE" value={m.wue} min={0} max={2} unit="L/kWh" color="var(--viz-liquid)" />
          </div>

          {flags.liquid && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 6 }}>Heat split</div>
              <SplitBar liquid={m.qLiquid} air={m.qAir} />
            </div>
          )}

          <div style={{ borderTop: "1px solid var(--divider)", paddingTop: 8, marginBottom: 12 }}>
            <MetricRow k="IT power" v={(m.itPower / 1000).toFixed(1)} unit="kW" />
            {flags.liquid && <MetricRow k="Coolant supply" v={m.cduSupply.toFixed(1)} unit="°C" />}
            {flags.liquid && <MetricRow k="Coolant return" v={m.cduReturn.toFixed(1)} unit="°C" tone={m.cduReturn > 45 ? "warn" : null} />}
            {flags.liquid && <MetricRow k="CDU ΔT" v={m.cduDeltaT.toFixed(1)} unit="K" />}
            <MetricRow k="Max air inlet" v={m.tMaxAir.toFixed(1)} unit="°C" tone={m.tMaxAir > 30 ? "warn" : null} />
            {flags.liquid && <MetricRow k="Max plate temp" v={m.plateMax.toFixed(1)} unit="°C" tone={m.plateMax > 60 ? "warn" : null} />}
            <MetricRow k="Cooling margin" v={m.coolingMargin.toFixed(1)} unit="K" tone={m.coolingMargin < 4 ? "error" : m.coolingMargin < 8 ? "warn" : "ok"} />
            {flags.liquid && <MetricRow k="Pump efficiency" v={m.pumpEff.toFixed(1)} unit="W/W" />}
          </div>

          {flags.metrics && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>Rolling 10-min</span>
                <span style={{ display: "inline-flex", gap: 8 }}>
                  <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.5625rem", color: "var(--viz-crit)" }}>● air max</span>
                  <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.5625rem", color: "var(--viz-liquid)" }}>● plate max</span>
                </span>
              </div>
              <RollingChart history={history} />
            </div>
          )}
        </React.Fragment>
      ) : flags.liquidReadout ? (
        <React.Fragment>
          <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 6 }}>Coupling preview</div>
          <SplitBar liquid={m.qLiquid} air={m.qAir} />
          <div style={{ borderTop: "1px solid var(--divider)", paddingTop: 8, marginTop: 12 }}>
            <MetricRow k="IT power" v={(m.itPower / 1000).toFixed(1)} unit="kW" />
            <MetricRow k="Coolant supply" v={m.cduSupply.toFixed(1)} unit="°C" />
            <MetricRow k="Coolant return" v={m.cduReturn.toFixed(1)} unit="°C" tone={m.cduReturn > 45 ? "warn" : null} />
            <MetricRow k="CDU ΔT" v={m.cduDeltaT.toFixed(1)} unit="K" />
            <MetricRow k="Max plate temp" v={m.plateMax.toFixed(1)} unit="°C" tone={m.plateMax > 60 ? "warn" : null} />
            <MetricRow k="Max air inlet" v={m.tMaxAir.toFixed(1)} unit="°C" tone={m.tMaxAir > 30 ? "warn" : null} />
          </div>
          <p style={{ margin: "12px 0 0", fontFamily: "var(--font-sans)", fontSize: "0.6875rem", color: "var(--text-tertiary)", lineHeight: 1.5 }}>
            Full PUE/WUE gauges, rolling chart and alarm panel arrive in <b style={{ color: "var(--text-secondary)" }}>Phase 5</b>.
          </p>
        </React.Fragment>
      ) : (
        <div style={{ padding: "20px 0", fontFamily: "var(--font-sans)", fontSize: "0.8125rem", color: "var(--text-tertiary)", lineHeight: 1.6 }}>
          {flags.air
            ? <span>Air ROM active — only <b style={{ color: "var(--text-secondary)" }}>t_min / t_max</b> are exposed this phase.<br /><br />T min {m.tMinAir.toFixed(1)}°C · T max {m.tMaxAir.toFixed(1)}°C</span>
            : <span>Dashboard metrics light up from <b style={{ color: "var(--text-secondary)" }}>Phase 5</b>.</span>}
        </div>
      )}

      {/* Alarm panel */}
      {flags.alarms && (
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>Alarms</span>
            <DBadge tone={alarms.length ? "error" : "success"} size="sm">{alarms.length ? `${alarms.length} active` : "All clear"}</DBadge>
          </div>
          {alarms.length === 0 ? (
            <div style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid var(--border)", background: "var(--success-soft)", fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "var(--success-fg)" }}>
              All systems within safety limits.
            </div>
          ) : alarms.map((a, i) => (
            <div key={i} style={{ display: "flex", gap: 8, padding: "8px 10px", marginBottom: 6, borderRadius: 8, border: `1px solid ${a.sev === "error" ? "var(--error)" : "var(--warning)"}`, background: a.sev === "error" ? "var(--error-soft)" : "var(--warning-soft)" }}>
              <span style={{ width: 6, height: 6, borderRadius: 999, background: a.sev === "error" ? "var(--error)" : "var(--warning)", marginTop: 5, flex: "0 0 auto", animation: "hcBlink 1.2s ease-in-out infinite" }} />
              <div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.625rem", fontWeight: 700, color: a.sev === "error" ? "var(--error-fg)" : "var(--warning-fg)", letterSpacing: "0.04em" }}>{a.code}</div>
                <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.6875rem", color: "var(--text-secondary)", marginTop: 1 }}>{a.msg}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
