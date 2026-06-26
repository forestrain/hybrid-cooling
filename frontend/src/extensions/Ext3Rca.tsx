// EXT-3 · Diagnosis — root-cause analysis (causal chain + cause graph).
// Faithful port of `viewExt3` + ext3Vals() + makeRcaGraph().
import React from "react";
import { useApp } from "../shell/AppContext";

type Cat = "User" | "Physics" | "Coupling" | "Thermal" | "Alarm" | "Cascade";

const RCA_CAT: Record<Cat, string> = {
  User: "var(--info)", Physics: "var(--viz-liquid)", Coupling: "var(--viz-air)",
  Thermal: "var(--warning)", Alarm: "var(--error)", Cascade: "var(--red-dot)",
};

function RcaGraph() {
  const cat = RCA_CAT;
  const nodes: { n: number; cat: Cat; title: string }[] = [
    { n: 1, cat: "User", title: "Pump 80→60%" }, { n: 2, cat: "User", title: "V2 valve 70→45%" },
    { n: 3, cat: "Physics", title: "CP-R2 capacity ↓" }, { n: 4, cat: "Coupling", title: "q_liquid < target" },
    { n: 5, cat: "Thermal", title: "T_plate 52→63°C" }, { n: 6, cat: "Alarm", title: "ALARM 63>60°C" },
    { n: 7, cat: "Cascade", title: "Air +117W" },
  ];
  const W = 840, NW = 176, NH = 58;
  const pos = [{ x: 16, y: 16 }, { x: 228, y: 16 }, { x: 440, y: 16 }, { x: 652, y: 16 }, { x: 652, y: 150 }, { x: 440, y: 150 }, { x: 228, y: 150 }];
  const edges: [number, number, string][] = [[0, 1, "mdot ▼25%"], [1, 2, "flow ▼57%"], [2, 3, "cap 380→198W"], [3, 4, "deficit 117W"], [4, 5, "ΔT/dt ↑"], [5, 6, "spill to air"]];
  const els: React.ReactNode[] = [];
  edges.forEach(([a, b, lab], i) => {
    const pa = pos[a], pb = pos[b];
    let x1: number, y1: number, x2: number, y2: number;
    if (pa.y === pb.y) {
      const dir = pb.x > pa.x ? 1 : -1;
      x1 = pa.x + (dir > 0 ? NW : 0); y1 = pa.y + NH / 2;
      x2 = pb.x + (dir > 0 ? 0 : NW); y2 = pb.y + NH / 2;
    } else {
      x1 = pa.x + NW / 2; y1 = pa.y + NH; x2 = pb.x + NW / 2; y2 = pb.y;
    }
    els.push(<line key={"e" + i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--border-strong)" strokeWidth={1.6} />);
    const ang = Math.atan2(y2 - y1, x2 - x1), ah = 6.5;
    els.push(<polygon key={"a" + i} points={`${x2},${y2} ${x2 - ah * Math.cos(ang - 0.5)},${y2 - ah * Math.sin(ang - 0.5)} ${x2 - ah * Math.cos(ang + 0.5)},${y2 - ah * Math.sin(ang + 0.5)}`} fill="var(--border-strong)" />);
    const lx = (x1 + x2) / 2, ly = (y1 + y2) / 2;
    els.push(<rect key={"lr" + i} x={lx - 40} y={ly - 9} width={80} height={18} rx={5} fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />);
    els.push(<text key={"lt" + i} x={lx} y={ly + 3.5} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={9} fill="var(--text-secondary)">{lab}</text>);
  });
  nodes.forEach((nd, i) => {
    const p = pos[i], c = cat[nd.cat];
    els.push(<rect key={"n" + i} x={p.x} y={p.y} width={NW} height={NH} rx={11} fill="var(--surface)" stroke={c} strokeWidth={nd.cat === "Alarm" ? 2.4 : 1.4} />);
    els.push(<circle key={"nc" + i} cx={p.x + 17} cy={p.y + 17} r={9} fill={c} />);
    els.push(<text key={"nn" + i} x={p.x + 17} y={p.y + 20.5} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={10} fontWeight={700} fill="#fff">{nd.n}</text>);
    els.push(<text key={"nt" + i} x={p.x + 33} y={p.y + 22} fontFamily="var(--font-sans)" fontSize={11.5} fontWeight={700} fill="var(--text)">{nd.title}</text>);
    els.push(<text key={"ncat" + i} x={p.x + 15} y={p.y + 45} fontFamily="var(--font-sans)" fontSize={9} fontWeight={700} fill={c} letterSpacing=".05em">{nd.cat.toUpperCase()}</text>);
  });
  return <svg width="100%" viewBox={`0 0 ${W} ${150 + NH + 16}`} style={{ display: "block" }}>{els}</svg>;
}

const STEPS: { n: number; t: string; cat: Cat; title: string; effect: string }[] = [
  { n: 1, t: "00:03:00", cat: "User", title: "Pump RPM decreased 80% → 60%", effect: "Total mdot 6.5 → 4.9 L/min  (▼ 25%)" },
  { n: 2, t: "00:09:00", cat: "User", title: "V2 valve opening reduced 70% → 45%", effect: "CP-R2 branch flow 1.42 → 0.61 L/min  (▼ 57%)" },
  { n: 3, t: "00:09:30", cat: "Physics", title: "CP-R2 heat-removal capacity dropped", effect: "capacity 380 → 198 W  (▼ 48%) · q = f(mdot 0.61, T_in 18°C, hA 820)" },
  { n: 4, t: "00:10:00", cat: "Coupling", title: "q_liquid_actual < target · R2 / S02", effect: "target 315 W, actual 198 W → 117 W deficit spilled to air side" },
  { n: 5, t: "00:11:30", cat: "Thermal", title: "CP-R2 T_plate rising 52 → 63.4°C", effect: "dT/dt = (Q_chip − q_liquid_actual) / (m_plate · cp)" },
  { n: 6, t: "00:12:00", cat: "Alarm", title: "T_plate 63.4°C > safety limit 60°C → ALARM", effect: "safety_limits.cold_plate_max_c breached" },
  { n: 7, t: "00:12:10", cat: "Cascade", title: "Air-side residual heat +117 W at R2", effect: "Air ROM rose +0.8°C near the Row-A hot aisle" },
];

const RECS = [
  { group: "Immediate", items: [{ id: "R1", text: "Open V2 valve to ≥ 65% to restore CP-R2 flow ≥ 1.1 L/min." }, { id: "R2", text: "If V2 cannot increase, reduce R2 server load below 280 W temporarily." }] },
  { group: "Short-term", items: [{ id: "R3", text: "Pump 60% is insufficient for full load + V2 partial closure. Minimum recommended RPM at this valve config: 72%." }, { id: "R4", text: "Liquid coverage for Rack 2 can be raised to 85% to add thermal margin." }] },
];

const LEGEND: [string, string][] = [
  ["var(--info)", "User op"], ["var(--viz-liquid)", "Physics"], ["var(--viz-air)", "Coupling"],
  ["var(--warning)", "Thermal"], ["var(--error)", "Alarm"], ["var(--red-dot)", "Cascade"],
];

export function Ext3Rca() {
  const { navigate, setView } = useApp();
  const [variant, setVariant] = React.useState<"chain" | "graph">("chain");

  const segStyle = (on: boolean): React.CSSProperties => ({
    height: 30, padding: "0 15px", border: "none", borderRadius: 7, cursor: "pointer",
    fontFamily: "var(--font-sans)", fontSize: "12.5px", fontWeight: on ? 700 : 500,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--text)" : "var(--text-secondary)",
    boxShadow: on ? "var(--shadow-sm)" : "none",
  });

  return (
    <section style={{ padding: "24px 28px 48px", maxWidth: 1000 }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>EXT-3 · Diagnosis</div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700, letterSpacing: "-.02em", color: "var(--text)", margin: "8px 0 0" }}>Root-cause analysis</h1>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 18px", borderRadius: 14, background: "var(--error-soft)", border: "1px solid var(--error)", marginBottom: 18 }}>
        <span style={{ width: 9, height: 9, borderRadius: 999, background: "var(--error)", flex: "0 0 auto", animation: "hcBlink 1.2s ease-in-out infinite" }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, color: "var(--error-fg)", letterSpacing: ".04em" }}>PLATE_OVERTEMP · R2 / CP-R2</div>
          <div style={{ fontSize: 13, color: "var(--text)", marginTop: 2 }}>T_plate = 63.4°C &gt; limit 60°C · triggered 00:12:00 · <span style={{ color: "var(--success-fg)", fontWeight: 600 }}>resolved 00:16:30</span></div>
        </div>
        <button onClick={() => navigate("ext2", { tPos: 720 })} style={{ flex: "0 0 auto", height: 32, padding: "0 13px", border: "1px solid var(--border-strong)", borderRadius: 8, background: "var(--surface)", color: "var(--text)", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: 12, fontWeight: 600 }}>View in timeline →</button>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>Root-cause chain</span>
        <div style={{ display: "flex", gap: 3, padding: 3, background: "var(--surface-sunken)", border: "1px solid var(--border)", borderRadius: 10 }}>
          <button onClick={() => setVariant("chain")} style={segStyle(variant === "chain")}>Causal chain</button>
          <button onClick={() => setVariant("graph")} style={segStyle(variant === "graph")}>Cause graph</button>
        </div>
      </div>

      {variant === "chain" && (
        <div style={{ display: "flex", flexDirection: "column", marginBottom: 24 }}>
          {STEPS.map((s, i) => {
            const color = RCA_CAT[s.cat];
            const notLast = i < STEPS.length - 1;
            return (
              <div key={s.n} style={{ display: "grid", gridTemplateColumns: "26px 1fr", gap: 16 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 26, height: 26, borderRadius: 999, background: color, color: "#fff", fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 700, flex: "0 0 26px" }}>{s.n}</div>
                  {notLast && <div style={{ flex: 1, width: 2, background: "var(--divider)", margin: "4px 0" }} />}
                </div>
                <div style={{ paddingBottom: 16 }}>
                  <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "13px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 7 }}>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "10.5px", color: "var(--text-tertiary)" }}>{s.t}</span>
                      <span style={{ display: "inline-flex", alignItems: "center", height: 20, padding: "0 9px", borderRadius: 999, background: `color-mix(in srgb, ${color} 15%, transparent)`, color, fontFamily: "var(--font-sans)", fontSize: 10, fontWeight: 700 }}>{s.cat}</span>
                    </div>
                    <div style={{ fontSize: "13.5px", fontWeight: 700, color: "var(--text)", lineHeight: 1.4 }}>{s.title}</div>
                    <div style={{ marginTop: 8, padding: "8px 11px", borderRadius: 9, background: "var(--surface-sunken)", fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-secondary)", lineHeight: 1.5 }}>{s.effect}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {variant === "graph" && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "18px 18px 14px", marginBottom: 24 }}>
          <RcaGraph />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 10, paddingTop: 12, borderTop: "1px solid var(--divider)" }}>
            {LEGEND.map(([c, label]) => (
              <span key={label} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "10.5px", color: "var(--text-secondary)" }}>
                <span style={{ width: 9, height: 9, borderRadius: 3, background: c }} />{label}
              </span>
            ))}
          </div>
        </div>
      )}

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "18px 20px" }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 14 }}>Recommendations</div>
        {RECS.map((g) => (
          <div key={g.group} style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--primary)", marginBottom: 8 }}>{g.group}</div>
            {g.items.map((it) => (
              <div key={it.id} style={{ display: "flex", gap: 11, padding: "8px 0", borderBottom: "1px solid var(--divider)" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, color: "var(--text-tertiary)", flex: "0 0 24px" }}>{it.id}</span>
                <span style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{it.text}</span>
              </div>
            ))}
          </div>
        ))}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 6, padding: "13px 15px", borderRadius: 12, background: "var(--primary-soft)", border: "1px solid var(--primary)" }}>
          <span style={{ color: "var(--primary)", fontSize: 14 }}>✦</span>
          <span style={{ flex: 1, fontSize: 13, color: "var(--text)", lineHeight: 1.5 }}>Run scenario <b>“Pump72_V2-70pct”</b> vs current to quantify the thermal / energy trade-off.</span>
          <button onClick={() => setView("ext1")} style={{ flex: "0 0 auto", height: 32, padding: "0 14px", border: "none", borderRadius: 8, background: "var(--primary)", color: "var(--text-on-primary)", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: 12, fontWeight: 700 }}>Create scenario →</button>
        </div>
        <div style={{ marginTop: 12, fontSize: "11.5px", color: "var(--text-tertiary)" }}>Confidence: <b style={{ color: "var(--success-fg)" }}>High</b> — physics-derived; Δmdot &gt; 50% is a strong causal signal.</div>
      </div>
    </section>
  );
}
