// EXT-1 · What-if — scenario list + side-by-side compare.
// Faithful port of the `viewExt1` <sc-if> block + ext1Vals().
// Scenario list loads from api.scenarios() (with the static presets as fallback)
// and merges in useApp().savedScenarios. Heat strips render client-side.
import React from "react";
import { useApp } from "../shell/AppContext";
import { api } from "../lib/api";
import { solve, sampleAir, tempColor } from "../lib/engine";
import type { Control } from "../lib/types";
import type { Scenario, ScenarioParams, Metrics, Severity } from "../lib/types";
import { sevStyle, scMetrics } from "./helpers";

// Static presets (mirror SCENARIOS in the design) — used until the backend responds.
const PRESETS: Scenario[] = [
  { id: "s1", name: "Baseline_v1", created: "06-16 09:00", params: { pump: 0.6, crac: 22, cov: 0.75 }, archived: false, metrics: emptyMetrics(), sev: "optimal", err: false },
  { id: "s2", name: "Pump80_CRAC22", created: "06-16 10:15", params: { pump: 0.8, crac: 22, cov: 0.75 }, archived: false, metrics: emptyMetrics(), sev: "optimal", err: false },
  { id: "s3", name: "Pump60_CRAC24", created: "06-16 11:02", params: { pump: 0.6, crac: 24, cov: 0.75 }, archived: false, metrics: emptyMetrics(), sev: "optimal", err: false },
  { id: "s4", name: "LiqCov88_AllRacks", created: "06-16 13:40", params: { pump: 0.78, crac: 20, cov: 0.88 }, archived: false, metrics: emptyMetrics(), sev: "optimal", err: false },
  { id: "s5", name: "LiqCov70_AllRacks", created: "06-16 14:10", params: { pump: 0.7, crac: 22, cov: 0.7 }, archived: true, metrics: emptyMetrics(), sev: "optimal", err: false },
  { id: "s6", name: "HighLoad_StressTest", created: "06-16 15:33", params: { pump: 0.62, crac: 24, cov: 0.7, loadScale: 1.55 }, archived: false, metrics: emptyMetrics(), sev: "optimal", err: false },
];

function emptyMetrics(): Metrics {
  return {
    pue: 0, wue: 0, itPower: 0, pumpPower: 0, cracFan: 0, liquidFraction: 0, airResidualFraction: 0,
    coolingMargin: 0, pumpEff: 0, cduDeltaT: 0, cduSupply: 0, cduReturn: 0, qLiquid: 0, qAir: 0,
    plateMax: 0, airMax: 0, tMinAir: 0, tMaxAir: 0,
  };
}

// Resolve metrics + severity for a scenario: always recompute client-side from
// params so the numbers come from the same formulas the design used.
function resolved(s: Scenario): { m: Metrics; sev: Severity; err: boolean; c: Control } {
  const mm = scMetrics(s.params);
  return { m: mm.m, sev: mm.sev, err: mm.err, c: mm.c };
}

function HeatStrip({ control }: { control: Control }) {
  const st = solve(control);
  const cols = 16, rows = 2, cw = 15, ch = 13, g = 2;
  const cells: React.ReactNode[] = [];
  for (let ry = 0; ry < rows; ry++)
    for (let cx = 0; cx < cols; cx++) {
      const gx = (cx / (cols - 1)) * 3.0;
      const gy = ry * 1.3 + 0.15;
      const t = sampleAir(st, control, gx, gy, 0.45);
      cells.push(<rect key={ry + "-" + cx} x={cx * (cw + g)} y={ry * (ch + g)} width={cw} height={ch} rx={2} fill={tempColor(t)} />);
    }
  const W = cols * (cw + g) - g, H = rows * (ch + g) - g;
  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: "block" }}>
      {cells}
    </svg>
  );
}

export function Ext1Scenarios() {
  const { selectedScenarios: sel, setSelectedScenarios, savedScenarios } = useApp();
  const [backend, setBackend] = React.useState<Scenario[] | null>(null);
  const [compare, setCompare] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    api.scenarios().then((r) => { if (alive) setBackend(r.scenarios); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const all: Scenario[] = [...(backend ?? PRESETS), ...savedScenarios];
  const can = sel.length === 2;

  const toggle = (id: string) => {
    const set = new Set(sel);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    setSelectedScenarios([...set]);
  };

  if (!compare) {
    return (
      <section style={{ padding: "26px 32px 56px" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginBottom: 22 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>EXT-1 · What-if</div>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700, letterSpacing: "-.02em", color: "var(--text)", margin: "8px 0 0" }}>Scenarios</h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{sel.length} selected</span>
            <button
              onClick={() => { if (can) setCompare(true); }}
              style={{
                height: 34, padding: "0 16px", borderRadius: 8, border: "none", cursor: can ? "pointer" : "not-allowed",
                fontFamily: "var(--font-sans)", fontSize: "12.5px", fontWeight: 700,
                background: can ? "var(--primary)" : "var(--surface-sunken)", color: can ? "var(--text-on-primary)" : "var(--text-disabled)",
              }}
            >
              Compare side-by-side
            </button>
          </div>
        </div>

        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "38px 1.6fr 1fr .7fr .8fr .9fr", gap: 10, padding: "11px 16px", borderBottom: "1px solid var(--border)", background: "var(--surface-sunken)" }}>
            <span />
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>Scenario</span>
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>Created</span>
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--text-tertiary)", textAlign: "right" }}>PUE</span>
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--text-tertiary)", textAlign: "right" }}>T_max</span>
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--text-tertiary)", textAlign: "right" }}>Status</span>
          </div>
          {all.map((s) => {
            const r = resolved(s);
            const ss = sevStyle(r.sev, s.archived);
            const checked = sel.includes(s.id);
            const tmaxColor = r.m.tMaxAir > 32 ? "var(--error-fg)" : r.m.tMaxAir > 30 ? "var(--warning-fg)" : "var(--text)";
            return (
              <div key={s.id} style={{ display: "grid", gridTemplateColumns: "38px 1.6fr 1fr .7fr .8fr .9fr", gap: 10, padding: "13px 16px", borderBottom: "1px solid var(--divider)", alignItems: "center" }}>
                <button
                  onClick={() => toggle(s.id)}
                  style={{
                    width: 20, height: 20, borderRadius: 6,
                    border: `1.5px solid ${checked ? "var(--primary)" : "var(--border-strong)"}`,
                    background: checked ? "var(--primary)" : "transparent", color: "var(--text-on-primary)",
                    cursor: "pointer", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", padding: 0,
                  }}
                >
                  {checked ? "✓" : ""}
                </button>
                <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 999, flex: "0 0 8px", background: ss.dot }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</span>
                </div>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px", color: "var(--text-tertiary)" }}>{s.created}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 600, color: "var(--text)", textAlign: "right" }}>{r.m.pue.toFixed(2)}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 600, textAlign: "right", color: tmaxColor }}>{r.m.tMaxAir.toFixed(1)}</span>
                <span style={{ display: "flex", justifyContent: "flex-end" }}><span style={ss.badge}>{ss.label}</span></span>
              </div>
            );
          })}
        </div>
        <p style={{ fontSize: "11.5px", color: "var(--text-tertiary)", margin: "14px 2px 0", lineHeight: 1.5 }}>
          Select exactly two scenarios, then compare. Status badges replace the spec's emoji with the brand's dot + word vocabulary (Optimal / Review / Alert / Archived).
        </p>
      </section>
    );
  }

  // ---- compare view ----
  const A = all.find((s) => s.id === sel[0])!;
  const B = all.find((s) => s.id === sel[1])!;
  const ma = resolved(A), mb = resolved(B);

  const colData = (s: Scenario, r: ReturnType<typeof resolved>) => {
    const p: ScenarioParams = s.params;
    const kpis = [
      { label: "PUE", value: r.m.pue.toFixed(2), unit: "" },
      { label: "CDU ΔT", value: r.m.cduDeltaT.toFixed(1), unit: "K" },
      { label: "Pump W", value: String(Math.round(r.m.pumpPower)), unit: "W" },
      { label: "T_max", value: r.m.tMaxAir.toFixed(1), unit: "°C" },
      { label: "q_liquid", value: String(Math.round(r.m.liquidFraction * 100)), unit: "%" },
    ];
    return {
      name: s.name, dot: sevStyle(r.sev, s.archived).dot,
      pump: Math.round((p.pump ?? 0) * 100) + "%",
      crac: (p.crac ?? 0) + "°C",
      cov: Math.round((p.cov ?? 0) * 100) + "%",
      control: r.c, tmax: r.m.tMaxAir.toFixed(1),
      tmaxFlag: r.m.tMaxAir > 32 ? "  ⚠ over limit" : "", kpis,
    };
  };
  const cols = [colData(A, ma), colData(B, mb)];

  const dArrowColor = (d: number, lowerBetter: boolean) => {
    const good = lowerBetter ? d < 0 : d > 0;
    return Math.abs(d) < 1e-6 ? "var(--text-secondary)" : good ? "var(--success-fg)" : "var(--error-fg)";
  };
  const dp = mb.m.pue - ma.m.pue;
  const dt = mb.m.tMaxAir - ma.m.tMaxAir;
  const dpw = mb.m.pumpPower - ma.m.pumpPower;
  const dcdu = mb.m.cduDeltaT - ma.m.cduDeltaT;
  const dliq = (mb.m.liquidFraction - ma.m.liquidFraction) * 100;
  const cmpDeltas = [
    { label: "PUE", delta: (dp <= 0 ? "▼ " : "▲ ") + Math.abs(dp).toFixed(2), detail: ma.m.pue.toFixed(2) + " → " + mb.m.pue.toFixed(2), color: dArrowColor(dp, true) },
    { label: "T_max (air)", delta: (dt <= 0 ? "▼ " : "▲ ") + Math.abs(dt).toFixed(1) + "°C", detail: ma.m.tMaxAir.toFixed(1) + " → " + mb.m.tMaxAir.toFixed(1), color: dArrowColor(dt, true) },
    { label: "Pump power", delta: (dpw <= 0 ? "▼ " : "▲ ") + Math.abs(Math.round(dpw)) + " W", detail: Math.round(ma.m.pumpPower) + " → " + Math.round(mb.m.pumpPower), color: dArrowColor(dpw, true) },
    { label: "CDU ΔT", delta: (dcdu <= 0 ? "▼ " : "▲ ") + Math.abs(dcdu).toFixed(1) + " K", detail: ma.m.cduDeltaT.toFixed(1) + " → " + mb.m.cduDeltaT.toFixed(1), color: "var(--text-secondary)" },
    { label: "q_liquid", delta: (dliq >= 0 ? "▲ " : "▼ ") + Math.abs(dliq).toFixed(0) + "%", detail: Math.round(ma.m.liquidFraction * 100) + " → " + Math.round(mb.m.liquidFraction * 100) + "%", color: dArrowColor(dliq, false) },
  ];
  const insight = dt < -0.3
    ? `${B.name} holds ${Math.abs(dt).toFixed(1)}°C more thermal margin for ${dpw > 0 ? "+" + Math.round(dpw) + " W pump cost" : "less pump power"}. ${dp <= 0 ? "PUE improves too — recommended for peak load." : "Weigh the PUE trade-off before adopting."}`
    : `${A.name} already runs cooler. ${B.name} adds ${dpw > 0 ? Math.round(dpw) + " W pump power" : "no pump saving"} without a thermal win — keep the baseline.`;

  return (
    <section style={{ padding: "26px 32px 56px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
        <button
          onClick={() => setCompare(false)}
          style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 32, padding: "0 13px", border: "1px solid var(--border)", borderRadius: 8, background: "var(--surface)", color: "var(--text-secondary)", fontFamily: "var(--font-sans)", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
        >
          ← Back
        </button>
        <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, letterSpacing: "-.01em", color: "var(--text)" }}>{`${A.name}  vs  ${B.name}`}</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginBottom: 18 }}>
        {cols.map((col, i) => (
          <div key={i} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "18px 18px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 14 }}>
              <span style={{ width: 9, height: 9, borderRadius: 999, background: col.dot }} />
              <span style={{ fontSize: 15, fontWeight: 700, color: "var(--text)" }}>{col.name}</span>
            </div>
            <div style={{ display: "flex", gap: 18, marginBottom: 16, fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-secondary)" }}>
              <span>pump <b style={{ color: "var(--text)" }}>{col.pump}</b></span>
              <span>CRAC <b style={{ color: "var(--text)" }}>{col.crac}</b></span>
              <span>cov <b style={{ color: "var(--text)" }}>{col.cov}</b></span>
            </div>
            <div style={{ borderRadius: 6, overflow: "hidden", marginBottom: 6 }}><HeatStrip control={col.control} /></div>
            <div style={{ fontSize: 11, color: "var(--text-tertiary)", marginBottom: 16 }}>Air field · T_max {col.tmax}°C{col.tmaxFlag}</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {col.kpis.map((k) => (
                <div key={k.label} style={{ background: "var(--surface-sunken)", border: "1px solid var(--border)", borderRadius: 10, padding: "9px 11px" }}>
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>{k.label}</div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 15, fontWeight: 700, color: "var(--text)", marginTop: 4 }}>
                    {k.value}<span style={{ fontSize: 10, color: "var(--text-tertiary)", fontWeight: 500, marginLeft: 2 }}>{k.unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "18px 20px" }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 14 }}>Delta summary</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 14, marginBottom: 16 }}>
          {cmpDeltas.map((d) => (
            <div key={d.label}>
              <div style={{ fontSize: 11, color: "var(--text-secondary)", marginBottom: 5 }}>{d.label}</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 700, color: d.color }}>{d.delta}</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: "10.5px", color: "var(--text-tertiary)", marginTop: 2 }}>{d.detail}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10, padding: "13px 15px", borderRadius: 12, background: "var(--primary-soft)", border: "1px solid var(--primary)" }}>
          <span style={{ color: "var(--primary)", fontSize: 14 }}>✦</span>
          <span style={{ fontSize: 13, color: "var(--text)", lineHeight: 1.55 }}>{insight}</span>
        </div>
      </div>
    </section>
  );
}
