// EXT-8 · Reporting — export report (section toggles + live A4 preview).
// Faithful port of `viewExt8` + ext8Vals(). KPIs come from the live engine.
import React from "react";
import { useApp } from "../shell/AppContext";
import { defaultControl, solve } from "../lib/engine";
import { checkBox } from "./helpers";

type SectionKey = "kpi" | "scenarios" | "timeline" | "rca" | "confidence" | "optimize";

const DEFS: { id: SectionKey; label: string; desc: string }[] = [
  { id: "kpi", label: "KPI summary", desc: "PUE, IT load, max air inlet, cooling margin" },
  { id: "scenarios", label: "Scenario comparison", desc: "Baseline_v1 vs LiqCov88 delta table" },
  { id: "timeline", label: "Event timeline", desc: "30-min replay with alarms & control changes" },
  { id: "rca", label: "Root-cause analysis", desc: "PLATE_OVERTEMP causal chain + recommendations" },
  { id: "confidence", label: "Model confidence", desc: "Per sub-model trust + overall 72%" },
  { id: "optimize", label: "Optimization result", desc: "Current vs optimized setpoints" },
];

export function Ext8Export() {
  const { live } = useApp();
  const m = live ? live.metrics : solve(defaultControl()).metrics;
  const [inc, setInc] = React.useState<Record<string, boolean>>({
    kpi: true, scenarios: true, timeline: true, rca: true, confidence: true, optimize: true, watermark: true,
  });

  const cnt = DEFS.filter((d) => inc[d.id]).length;
  const wm = checkBox(inc.watermark);

  const kpi = [
    { label: "PUE", value: m.pue.toFixed(2), unit: "" },
    { label: "IT load", value: (m.itPower / 1000).toFixed(1), unit: "kW" },
    { label: "Max air inlet", value: m.tMaxAir.toFixed(1), unit: "°C" },
    { label: "Cooling margin", value: m.coolingMargin.toFixed(1), unit: "K" },
  ];

  const toggle = (id: string) => setInc((s) => ({ ...s, [id]: !s[id] }));

  return (
    <section style={{ padding: "24px 28px 48px", maxWidth: 1060 }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>EXT-8 · Reporting</div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700, letterSpacing: "-.02em", color: "var(--text)", margin: "8px 0 0" }}>Export report</h1>
        </div>
        <button onClick={() => { try { window.print(); } catch { /* noop */ } }} style={{ height: 38, padding: "0 18px", border: "none", borderRadius: 9, background: "var(--primary)", color: "var(--text-on-primary)", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 700 }}>Export PDF · {cnt} sections</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 18 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "16px 18px" }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 12 }}>Include sections</div>
            {DEFS.map((d) => {
              const cb = checkBox(inc[d.id]);
              return (
                <div key={d.id} style={{ display: "flex", alignItems: "flex-start", gap: 11, padding: "9px 0", borderBottom: "1px solid var(--divider)" }}>
                  <button onClick={() => toggle(d.id)} style={cb.style}>{cb.mark}</button>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text)" }}>{d.label}</span>
                    <span style={{ display: "block", fontSize: "10.5px", color: "var(--text-tertiary)", lineHeight: 1.4 }}>{d.desc}</span>
                  </span>
                </div>
              );
            })}
            <div style={{ display: "flex", alignItems: "center", gap: 11, padding: "11px 0 2px" }}>
              <button onClick={() => toggle("watermark")} style={wm.style}>{wm.mark}</button>
              <span style={{ fontSize: "12.5px", fontWeight: 600, color: "var(--text)" }}>Draft watermark</span>
            </div>
          </div>
        </div>

        <div style={{ background: "var(--surface-sunken)", border: "1px solid var(--border)", borderRadius: 16, padding: 22, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative", width: "100%", maxWidth: 520, background: "#fff", borderRadius: 6, boxShadow: "0 8px 30px rgba(2,3,4,.4)", padding: "34px 36px", overflow: "hidden" }}>
            {inc.watermark && (
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
                <span style={{ fontFamily: "var(--font-display)", fontSize: 64, fontWeight: 800, color: "rgba(212,33,40,.07)", transform: "rotate(-28deg)", letterSpacing: ".05em" }}>DRAFT</span>
              </div>
            )}
            <div style={{ position: "relative" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "2px solid #111827", paddingBottom: 12, marginBottom: 16 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <span style={{ width: 11, height: 11, borderRadius: 999, background: "#d42128" }} />
                    <span style={{ fontFamily: "var(--font-display)", fontSize: 15, fontWeight: 800, color: "#111827" }}>Red Dot AI</span>
                  </div>
                  <div style={{ fontSize: 10, color: "#6b7280", marginTop: 3 }}>Hybrid Cooling Digital Twin · SLA report</div>
                </div>
                <div style={{ textAlign: "right", fontFamily: "var(--font-mono)", fontSize: 9, color: "#6b7280" }}>SIN-DC-04<br />2026-06-16 16:42</div>
              </div>

              {inc.kpi && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: "8.5px", fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "#9ca3af", marginBottom: 8 }}>Energy overview</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
                    {kpi.map((k) => (
                      <div key={k.label} style={{ border: "1px solid #e5e7eb", borderRadius: 8, padding: "8px 9px" }}>
                        <div style={{ fontSize: "7.5px", fontWeight: 700, letterSpacing: ".05em", textTransform: "uppercase", color: "#9ca3af" }}>{k.label}</div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 15, fontWeight: 700, color: "#111827", marginTop: 3 }}>{k.value}<span style={{ fontSize: 8, color: "#9ca3af", marginLeft: 1 }}>{k.unit}</span></div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {inc.scenarios && (
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: "8.5px", fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "#9ca3af", marginBottom: 6 }}>Scenario comparison</div>
                  <div style={{ fontSize: 10, color: "#374151", lineHeight: 1.5 }}>Baseline_v1 → LiqCov88_AllRacks: <b>T_max −3.2°C</b>, PUE −0.04, pump +210 W. Recommended for peak-load windows.</div>
                </div>
              )}

              {inc.rca && (
                <div style={{ marginBottom: 14, padding: "9px 11px", borderLeft: "2px solid #d42128", background: "#fef2f2", borderRadius: "0 6px 6px 0" }}>
                  <div style={{ fontSize: "8.5px", fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "#b91c1c", marginBottom: 3 }}>RCA · PLATE_OVERTEMP R2</div>
                  <div style={{ fontSize: "9.5px", color: "#374151", lineHeight: 1.5 }}>Pump 80→60% + V2 70→45% cut CP-R2 flow 57% → capacity 380→198 W → T_plate 63.4°C. Resolved by restoring V2.</div>
                </div>
              )}

              {inc.confidence && (
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: "8.5px", fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "#9ca3af", marginBottom: 5 }}>Model confidence · 72% overall</div>
                  <div style={{ height: 6, borderRadius: 999, background: "#f3f4f6", overflow: "hidden" }}><div style={{ width: "72%", height: "100%", background: "#d97706", borderRadius: 999 }} /></div>
                </div>
              )}

              {inc.timeline && (
                <div style={{ marginBottom: 14, fontSize: "9.5px", color: "#6b7280", lineHeight: 1.5 }}><b style={{ color: "#374151" }}>Timeline ·</b> 10 events over 30 min · 1 alarm · 1 solver fallback (recovered).</div>
              )}

              {inc.optimize && (
                <div style={{ fontSize: "9.5px", color: "#6b7280", lineHeight: 1.5 }}><b style={{ color: "#374151" }}>Optimization ·</b> pump 55→63%, CRAC 23→21°C → PUE −0.05, T_plate within limit.</div>
              )}

              <div style={{ marginTop: 18, paddingTop: 10, borderTop: "1px solid #e5e7eb", fontSize: "7.5px", color: "#9ca3af", lineHeight: 1.5 }}>Approximation for trend analysis &amp; control validation — not a full CFD verification result. © Red Dot Analytics Pte. Ltd.</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
