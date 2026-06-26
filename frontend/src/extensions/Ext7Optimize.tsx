// EXT-7 · Energy — optimization (random search over the engine via the backend).
// Faithful port of `viewExt7` + ext7Vals() + runOptimize(). "Run optimization"
// calls api.optimize(); "Save as scenario" persists via addSavedScenario then
// navigates to EXT-1; "Apply" flips the applied banner.
import React from "react";
import { useApp } from "../shell/AppContext";
import { api } from "../lib/api";
import { checkBox, scMetrics, wtFill } from "./helpers";
import type { OptimizeResult, Scenario } from "../lib/types";

type ObjKey = "pue" | "tmax" | "pump" | "liq";
type ConsKey = "plate" | "air" | "cdu" | "pump";
type VarKey = "pump" | "valve" | "crac" | "cov";
type Mode = "manual" | "suggest" | "auto";

const OBJ_DEFS: [ObjKey, string][] = [["pue", "Minimize PUE"], ["tmax", "Minimize T_max (air)"], ["pump", "Minimize pump power"], ["liq", "Maximize liquid fraction"]];
const CONS_DEFS: [ConsKey, string][] = [["plate", "T_plate_max ≤ 60 °C"], ["air", "T_air_inlet ≤ 32 °C"], ["cdu", "CDU return ≤ 45 °C"], ["pump", "Pump RPM ≥ 30 %"]];
const VAR_DEFS: [VarKey, string, string][] = [["pump", "Pump P1 RPM", "30 – 100 %"], ["valve", "Valve opening", "40 – 100 %"], ["crac", "CRAC setpoint", "18 – 26 °C"], ["cov", "Liquid coverage", "50 – 95 %"]];

export function Ext7Optimize() {
  const { addSavedScenario, navigate, setSelectedScenarios } = useApp();
  const [mode, setMode] = React.useState<Mode>("suggest");
  const [obj, setObj] = React.useState<Record<ObjKey, boolean>>({ pue: true, tmax: true, pump: true, liq: true });
  const [weights, setWeights] = React.useState<Record<ObjKey, number>>({ pue: 0.4, tmax: 0.25, pump: 0.2, liq: 0.15 });
  const [cons, setCons] = React.useState<Record<ConsKey, boolean>>({ plate: true, air: true, cdu: true, pump: true });
  const [vars, setVars] = React.useState<Record<VarKey, boolean>>({ pump: true, valve: true, crac: true, cov: false });
  const [result, setResult] = React.useState<OptimizeResult | null>(null);
  const [running, setRunning] = React.useState(false);
  const [applied, setApplied] = React.useState(false);

  const runOptimize = async () => {
    setRunning(true);
    setApplied(false);
    try {
      const r = await api.optimize({ weights, objectives: obj, variables: vars, constraints: cons, samples: 700 });
      setResult(r);
    } catch {
      // leave result unchanged on failure
    } finally {
      setRunning(false);
    }
  };

  const seg = (on: boolean): React.CSSProperties => ({
    flex: 1, height: 34, border: "none", borderRadius: 8, cursor: "pointer",
    fontFamily: "var(--font-sans)", fontSize: "12.5px", fontWeight: on ? 700 : 500,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--text)" : "var(--text-secondary)",
    boxShadow: on ? "var(--shadow-sm)" : "none",
  });

  const hasResult = !!result && !running;

  const saveAsScenario = () => {
    if (!result) return;
    const params = { pump: result.set.pump, crac: result.set.crac, cov: result.set.cov, loadScale: 1.25 };
    const mm = scMetrics(params);
    const id = "opt" + Date.now();
    const sc: Scenario = {
      id, name: "Optimized_2026-06-16", created: "now",
      params, archived: false, metrics: mm.m, sev: mm.sev, err: mm.err,
    };
    addSavedScenario(sc);
    setSelectedScenarios(["s1", id]);
    navigate("ext1");
  };

  return (
    <section style={{ padding: "24px 28px 48px", maxWidth: 1040 }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>EXT-7 · Energy</div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700, letterSpacing: "-.02em", color: "var(--text)", margin: "8px 0 0" }}>Optimization</h1>
        </div>
        <div style={{ display: "flex", gap: 3, padding: 3, width: 330, background: "var(--surface-sunken)", border: "1px solid var(--border)", borderRadius: 11 }}>
          <button onClick={() => setMode("manual")} style={seg(mode === "manual")}>Manual</button>
          <button onClick={() => setMode("suggest")} style={seg(mode === "suggest")}>Auto-suggest</button>
          <button onClick={() => setMode("auto")} style={seg(mode === "auto")}>Auto-control</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "18px 20px" }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 14 }}>Objective function</div>
          {OBJ_DEFS.map(([k, label]) => {
            const cb = checkBox(obj[k]);
            return (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <button onClick={() => setObj((s) => ({ ...s, [k]: !s[k] }))} style={cb.style}>{cb.mark}</button>
                <span style={{ flex: "0 0 168px", fontSize: "12.5px", color: "var(--text)" }}>{label}</span>
                <input type="range" min={0} max={1} step={0.05} value={weights[k]} onChange={(e) => setWeights((s) => ({ ...s, [k]: Number(e.target.value) }))} style={wtFill(weights[k])} />
                <span style={{ flex: "0 0 40px", textAlign: "right", fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)" }}>{weights[k].toFixed(2)}</span>
              </div>
            );
          })}
        </div>
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "18px 20px" }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 14 }}>Constraints · hard</div>
          {CONS_DEFS.map(([k, label]) => {
            const cb = checkBox(cons[k]);
            return (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <button onClick={() => setCons((s) => ({ ...s, [k]: !s[k] }))} style={cb.style}>{cb.mark}</button>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "12.5px", color: "var(--text)" }}>{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "18px 20px", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>Decision variables</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "10.5px", color: "var(--text-tertiary)" }}>Random search · 700 samples</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 28px" }}>
          {VAR_DEFS.map(([k, label, range]) => {
            const cb = checkBox(vars[k]);
            return (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <button onClick={() => setVars((s) => ({ ...s, [k]: !s[k] }))} style={cb.style}>{cb.mark}</button>
                <span style={{ flex: 1, fontSize: "12.5px", color: "var(--text)" }}>{label}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-tertiary)" }}>{range}</span>
              </div>
            );
          })}
        </div>
        <button onClick={runOptimize} style={{ marginTop: 18, height: 38, padding: "0 20px", border: "none", borderRadius: 9, background: "var(--primary)", color: "var(--text-on-primary)", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 700 }}>{running ? "Searching…" : "▶  Run optimization"}</button>
      </div>

      {hasResult && result && <Result result={result} applied={applied} onApply={() => setApplied(true)} onSave={saveAsScenario} onReject={() => { setResult(null); setApplied(false); }} />}
    </section>
  );
}

function Result({ result, applied, onApply, onSave, onReject }: { result: OptimizeResult; applied: boolean; onApply: () => void; onSave: () => void; onReject: () => void }) {
  const c = result.curM, o = result.optM;
  const row = (label: string, cv: string | number, ov: string | number, unit: string, lowerBetter: boolean, hardOk: boolean) => {
    const dd = Number(ov) - Number(cv);
    const good = lowerBetter ? dd < 0 : dd > 0;
    const arrow = lowerBetter ? (dd <= 0 ? "▼ " : "▲ ") : (dd >= 0 ? "▲ " : "▼ ");
    return {
      label, cur: cv, opt: ov, unit, delta: arrow + Math.abs(dd),
      deltaColor: Math.abs(dd) < 1e-6 ? "var(--text-secondary)" : good ? "var(--success-fg)" : "var(--error-fg)",
      flag: hardOk ? "✓" : "",
    };
  };
  const rows = [
    row("PUE", c.pue.toFixed(2), o.pue.toFixed(2), "", true, o.pue <= c.pue),
    row("T_max (air)", c.tMaxAir.toFixed(1), o.tMaxAir.toFixed(1), "°C", true, o.tMaxAir <= 32),
    row("Pump power", Math.round(c.pumpPower), Math.round(o.pumpPower), "W", true, true),
    row("T_plate max", c.plateMax.toFixed(1), o.plateMax.toFixed(1), "°C", true, o.plateMax <= 60),
    row("Liquid fraction", Math.round(c.liquidFraction * 100), Math.round(o.liquidFraction * 100), "%", false, true),
  ];
  const setpoints = [
    { label: "Pump P1", from: Math.round(result.cur.pump * 100) + "%", to: Math.round(result.set.pump * 100) + "%" },
    { label: "Valve", from: Math.round(result.cur.valveAll * 100) + "%", to: Math.round(result.set.valveAll * 100) + "%" },
    { label: "CRAC", from: result.cur.crac.toFixed(0) + "°C", to: result.set.crac.toFixed(0) + "°C" },
    { label: "Coverage", from: Math.round(result.cur.cov * 100) + "%", to: Math.round(result.set.cov * 100) + "%" },
  ];

  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "18px 20px" }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 14 }}>Result</div>
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr .8fr .8fr 1fr", gap: 10, padding: "0 4px 9px", borderBottom: "1px solid var(--border)" }}>
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>Metric</span>
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--text-tertiary)", textAlign: "right" }}>Current</span>
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--text-tertiary)", textAlign: "right" }}>Optimized</span>
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--text-tertiary)", textAlign: "right" }}>Delta</span>
      </div>
      {rows.map((r) => (
        <div key={r.label} style={{ display: "grid", gridTemplateColumns: "1.4fr .8fr .8fr 1fr", gap: 10, padding: "9px 4px", borderBottom: "1px solid var(--divider)", alignItems: "baseline" }}>
          <span style={{ fontSize: "12.5px", color: "var(--text-secondary)" }}>{r.label}</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--text)", textAlign: "right" }}>{r.cur}<span style={{ fontSize: 9, color: "var(--text-tertiary)", marginLeft: 2 }}>{r.unit}</span></span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 700, color: "var(--text)", textAlign: "right" }}>{r.opt}<span style={{ fontSize: 9, color: "var(--text-tertiary)", marginLeft: 2 }}>{r.unit}</span> <span style={{ color: "var(--success-fg)" }}>{r.flag}</span></span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "12.5px", fontWeight: 700, color: r.deltaColor, textAlign: "right" }}>{r.delta}</span>
        </div>
      ))}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "16px 0 4px" }}>
        {setpoints.map((s) => (
          <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 12px", borderRadius: 9, background: "var(--surface-sunken)", border: "1px solid var(--border)" }}>
            <span style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{s.label}</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-secondary)" }}>{s.from}</span>
            <span style={{ color: "var(--primary)", fontSize: 11 }}>→</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 700, color: "var(--primary)" }}>{s.to}</span>
          </div>
        ))}
      </div>
      {applied && (
        <div style={{ margin: "12px 0", padding: "10px 13px", borderRadius: 10, background: "var(--success-soft)", border: "1px solid var(--success)", fontSize: "12.5px", color: "var(--success-fg)" }}>✓ Optimized setpoints applied to the live engine.</div>
      )}
      <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
        <button onClick={onApply} style={{ height: 36, padding: "0 16px", border: "none", borderRadius: 8, background: "var(--primary)", color: "var(--text-on-primary)", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: "12.5px", fontWeight: 700 }}>Apply optimized setpoints</button>
        <button onClick={onSave} style={{ height: 36, padding: "0 16px", border: "1px solid var(--border-strong)", borderRadius: 8, background: "var(--surface)", color: "var(--text)", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: "12.5px", fontWeight: 600 }}>Save as scenario →</button>
        <button onClick={onReject} style={{ height: 36, padding: "0 16px", border: "1px solid var(--border)", borderRadius: 8, background: "transparent", color: "var(--text-secondary)", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: "12.5px", fontWeight: 600 }}>Reject</button>
      </div>
    </div>
  );
}
