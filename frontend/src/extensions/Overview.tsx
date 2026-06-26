// EXT home · Information architecture — overview of the eight extension surfaces.
// Faithful port of the `viewHome` <sc-if> block + homeVals().
import React from "react";
import { defaultControl, solve } from "../lib/engine";
import { icons, type IconKey } from "../lib/icons";
import { useApp, type View } from "../shell/AppContext";

interface ExtCard {
  tag: string;
  title: string;
  desc: string;
  key: View;
  icon: IconKey;
}

const DEFS: ExtCard[] = [
  { tag: "EXT-1", title: "Scenario & what-if", desc: "Save, load and compare cooling strategies side by side with delta analysis.", key: "ext1", icon: "ext1" },
  { tag: "EXT-2", title: "Event timeline & replay", desc: "Control changes, alarms and solver fallbacks on a scrubable timeline.", key: "ext2", icon: "ext2" },
  { tag: "EXT-3", title: "Root-cause analysis", desc: "Automatic causal chain and recommendations behind every alarm.", key: "ext3", icon: "ext3" },
  { tag: "EXT-4", title: "Model confidence", desc: "Per sub-model confidence so results are never mistaken for full CFD.", key: "ext4", icon: "ext4" },
  { tag: "EXT-5", title: "Config validation", desc: "Integrity-check any uploaded datacenter JSON before it loads.", key: "ext5", icon: "ext5" },
  { tag: "EXT-6", title: "Telemetry mapping", desc: "Bind real DCIM / BMS / CDU points to model components.", key: "ext6", icon: "ext6" },
  { tag: "EXT-7", title: "Optimization", desc: "Search pump, valve and CRAC setpoints against objectives + constraints.", key: "ext7", icon: "ext7" },
  { tag: "EXT-8", title: "Export report", desc: "One-click PUE / alarm / RCA snapshot for demos and SLA reviews.", key: "ext8", icon: "ext8" },
];

function Card({ c, onClick }: { c: ExtCard; onClick: () => void }) {
  const [hover, setHover] = React.useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        textAlign: "left", background: "var(--surface)", border: `1px solid ${hover ? "var(--primary)" : "var(--border)"}`,
        borderRadius: 16, padding: "18px 18px 16px", cursor: "pointer", fontFamily: "var(--font-sans)",
        display: "flex", flexDirection: "column", gap: 7, minHeight: 158,
        transform: hover ? "translateY(-2px)" : "none",
        transition: "border-color .2s var(--ease-standard),transform .2s var(--ease-standard)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, color: "var(--primary)" }}>{c.tag}</span>
        <span style={{ display: "flex", width: 18, height: 18, color: "var(--text-tertiary)" }}>{icons[c.icon]}</span>
      </div>
      <div style={{ fontSize: "14.5px", fontWeight: 700, color: "var(--text)", marginTop: 2 }}>{c.title}</div>
      <div style={{ fontSize: 12, lineHeight: 1.55, color: "var(--text-secondary)" }}>{c.desc}</div>
      <div style={{ marginTop: "auto", fontSize: 11, fontWeight: 600, color: "var(--primary)" }}>Open →</div>
    </button>
  );
}

export function Overview() {
  const { setView, live } = useApp();
  const m = live ? live.metrics : solve(defaultControl()).metrics;
  const homeStats = [
    { label: "Live PUE", value: m.pue.toFixed(2), unit: "ratio" },
    { label: "IT power", value: (m.itPower / 1000).toFixed(1), unit: "kW" },
    { label: "Max air inlet", value: m.tMaxAir.toFixed(1), unit: "°C" },
    { label: "Liquid fraction", value: String(Math.round(m.liquidFraction * 100)), unit: "%" },
    { label: "Cooling margin", value: m.coolingMargin.toFixed(1), unit: "K" },
  ];

  return (
    <section style={{ padding: "30px 36px 56px", maxWidth: 1200 }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>00 · Information architecture</div>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 30, fontWeight: 700, letterSpacing: "-.02em", color: "var(--text)", margin: "10px 0 8px" }}>Extension surfaces</h1>
      <p style={{ maxWidth: 680, fontSize: 14, lineHeight: 1.65, color: "var(--text-secondary)", margin: "0 0 26px" }}>
        Eight surfaces wrap the same weak-coupling engine that drives the 3-panel sandbox — turning the real-time twin into an SLA Guard, Energy Optimizer and O&amp;M assistant. The strip below is the engine's live state; every module reads from it.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 12, marginBottom: 34 }}>
        {homeStats.map((st) => (
          <div key={st.label} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "14px 15px" }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>{st.label}</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 23, fontWeight: 700, color: "var(--text)", marginTop: 8, lineHeight: 1 }}>
              {st.value}<span style={{ fontSize: 12, color: "var(--text-tertiary)", fontWeight: 500, marginLeft: 3 }}>{st.unit}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 14 }}>Modules · ordered by plan priority</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
        {DEFS.map((c) => (
          <Card key={c.key} c={c} onClick={() => setView(c.key)} />
        ))}
      </div>
    </section>
  );
}
