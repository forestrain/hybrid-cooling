// EXT-6 · Ingestion — telemetry mapping (bind external points to model targets).
// Faithful port of `viewExt6` + ext6Vals() + MAP_POINTS / MODEL_TARGETS.
import React from "react";
import { useApp } from "../shell/AppContext";

interface MapPoint { id: string; src: string; label: string; val: string; unit: string; live: boolean; }
interface ModelTarget { id: string; label: string; comp: string; }

const MAP_POINTS: MapPoint[] = [
  { id: "ext.dcim.crac01.supply", src: "DCIM", label: "CRAC-01 supply air", val: "22.4", unit: "°C", live: true },
  { id: "ext.cdu.p1.rpm_pct", src: "CDU", label: "Pump P1 speed", val: "78", unit: "%", live: true },
  { id: "ext.cdu.p1.flow_lpm", src: "CDU", label: "Loop flow rate", val: "6.31", unit: "L/min", live: true },
  { id: "ext.bms.facility.water_c", src: "BMS", label: "Facility water temp", val: "15.2", unit: "°C", live: true },
  { id: "ext.dcim.rackB03.inlet_c", src: "DCIM", label: "Rack B-03 inlet", val: "27.8", unit: "°C", live: true },
  { id: "ext.cdu.return_c", src: "CDU", label: "CDU return temp", val: "41.6", unit: "°C", live: false },
];

const MODEL_TARGETS: ModelTarget[] = [
  { id: "crac.setpoint", label: "CRAC setpoint", comp: "Air ROM" },
  { id: "pump.p1.rpm", label: "Pump P1 RPM", comp: "Hydraulics" },
  { id: "cdu.flow", label: "CDU loop flow", comp: "Hydraulics" },
  { id: "cdu.supply", label: "CDU supply temp", comp: "CDU model" },
  { id: "cdu.return", label: "CDU return temp", comp: "CDU model" },
  { id: "air.rackB03.inlet", label: "Rack B-03 air inlet", comp: "Air ROM" },
];

const INITIAL_BINDINGS: Record<string, string | null> = {
  "ext.dcim.crac01.supply": "crac.setpoint",
  "ext.cdu.p1.rpm_pct": "pump.p1.rpm",
  "ext.cdu.p1.flow_lpm": "cdu.flow",
  "ext.bms.facility.water_c": null,
  "ext.dcim.rackB03.inlet_c": "air.rackB03.inlet",
  "ext.cdu.return_c": "cdu.return",
};

const SRC_TONE: Record<string, string> = { DCIM: "var(--info-fg)", CDU: "var(--viz-liquid)", BMS: "var(--viz-cool)" };

const COMP_ROWS = [
  { label: "Pump P1 RPM", real: "78%", model: "80%", drift: "+2%", ok: true },
  { label: "Loop flow", real: "6.31 L/min", model: "6.18 L/min", drift: "−2.1%", ok: true },
  { label: "Rack B-03 inlet", real: "27.8°C", model: "26.4°C", drift: "−1.4°C", ok: true },
  { label: "CDU return", real: "41.6°C", model: "43.9°C", drift: "+2.3°C", ok: false },
];

export function Ext6Telemetry() {
  const { setView } = useApp();
  const [bindings, setBindings] = React.useState<Record<string, string | null>>(INITIAL_BINDINGS);
  const [mapSel, setMapSel] = React.useState("ext.bms.facility.water_c");

  const usedTargets = new Set(Object.values(bindings).filter(Boolean) as string[]);
  const boundCount = (Object.values(bindings).filter(Boolean) as string[]).length;

  const sel = MAP_POINTS.find((p) => p.id === mapSel);
  const selBinding = sel ? bindings[sel.id] : null;

  return (
    <section style={{ padding: "24px 28px 48px", maxWidth: 1040 }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>EXT-6 · Ingestion</div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700, letterSpacing: "-.02em", color: "var(--text)", margin: "8px 0 0" }}>Telemetry mapping</h1>
        </div>
        <span style={{ fontSize: 12, color: "var(--text-secondary)" }}><b style={{ color: "var(--text)" }}>{boundCount}</b> / {MAP_POINTS.length} points bound</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.55fr 1fr", gap: 16 }}>
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "70px 1.5fr 1fr 1.4fr 78px", gap: 12, padding: "11px 16px", borderBottom: "1px solid var(--border)", background: "var(--surface-sunken)" }}>
            {["Source", "External point", "Value", "Model target"].map((h) => (
              <span key={h} style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>{h}</span>
            ))}
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--text-tertiary)", textAlign: "right" }}>State</span>
          </div>
          {MAP_POINTS.map((p) => {
            const tgt = bindings[p.id];
            const tObj = MODEL_TARGETS.find((t) => t.id === tgt);
            const isSel = mapSel === p.id;
            return (
              <div key={p.id} onClick={() => setMapSel(p.id)} style={{ display: "grid", gridTemplateColumns: "70px 1.5fr 1fr 1.4fr 78px", gap: 12, padding: "12px 16px", borderBottom: "1px solid var(--divider)", alignItems: "center", cursor: "pointer", background: isSel ? "var(--primary-soft-12)" : "transparent" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "10.5px", fontWeight: 700, color: SRC_TONE[p.src] || "var(--text-secondary)" }}>{p.src}</span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "12.5px", fontWeight: 600, color: "var(--text)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.label}</div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "9.5px", color: "var(--text-tertiary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.id}</div>
                </div>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 700, color: "var(--text)" }}>{p.val}<span style={{ fontSize: 9, color: "var(--text-tertiary)", fontWeight: 500, marginLeft: 2 }}>{p.unit}</span></span>
                <span style={{ fontSize: 12, fontWeight: 600, color: tObj ? "var(--text)" : "var(--text-tertiary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tObj ? tObj.label : "— unmapped —"}</span>
                <span style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 5 }}>
                  <span style={{ width: 6, height: 6, borderRadius: 999, background: p.live ? "var(--success)" : "var(--text-tertiary)", animation: "hcBlink 1.5s ease-in-out infinite" }} />
                  <span style={{ fontSize: 10, color: "var(--text-tertiary)" }}>{p.live ? "live" : "stale"}</span>
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "16px 18px" }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 4 }}>Bind point</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 1 }}>{sel ? sel.label : "—"}</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: "10.5px", color: "var(--text-tertiary)", marginBottom: 14 }}>{sel ? sel.id : ""} · {sel ? sel.val + " " + sel.unit : ""}</div>
            {MODEL_TARGETS.map((t) => {
              const active = selBinding === t.id;
              const taken = usedTargets.has(t.id) && !active;
              return (
                <button
                  key={t.id}
                  onClick={() => { if (taken || !sel) return; setBindings((s) => ({ ...s, [sel.id]: active ? null : t.id })); }}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", padding: "10px 13px", borderRadius: 10, border: `1px solid ${active ? "var(--primary)" : "var(--border)"}`, background: active ? "var(--primary-soft)" : taken ? "var(--surface-sunken)" : "var(--surface)", cursor: taken ? "not-allowed" : "pointer", marginBottom: 8, opacity: taken ? 0.5 : 1 }}
                >
                  <span style={{ textAlign: "left" }}>
                    <span style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text)" }}>{t.label}</span>
                    <span style={{ display: "block", fontSize: "10.5px", color: "var(--text-tertiary)" }}>{t.comp}</span>
                  </span>
                  {active && <span style={{ color: "var(--primary)", fontSize: 14, fontWeight: 700 }}>✓</span>}
                </button>
              );
            })}
          </div>

          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "16px 18px" }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 12 }}>Model vs real</div>
            {COMP_ROWS.map((c) => (
              <div key={c.label} style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 64px", gap: 8, padding: "7px 0", borderBottom: "1px solid var(--divider)", alignItems: "baseline" }}>
                <span style={{ fontSize: "11.5px", color: "var(--text-secondary)" }}>{c.label}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px", color: "var(--text)", textAlign: "right" }}>{c.real}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px", color: "var(--text-tertiary)", textAlign: "right" }}>{c.model}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "11.5px", fontWeight: 700, color: c.ok ? "var(--success-fg)" : "var(--warning-fg)", textAlign: "right" }}>{c.drift}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 10, color: "var(--text-tertiary)" }}><span>real</span><span>model · drift</span></div>
            <button onClick={() => setView("engine")} style={{ marginTop: 14, width: "100%", height: 34, border: "none", borderRadius: 8, background: "var(--primary)", color: "var(--text-on-primary)", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: "12.5px", fontWeight: 700 }}>Sync bindings to engine →</button>
          </div>
        </div>
      </div>
    </section>
  );
}
