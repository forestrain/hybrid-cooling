// EXT-4 · Trust — per sub-model confidence rows + overall confidence.
// Faithful port of `viewExt4` + ext4Vals().
import React from "react";
import { useApp } from "../shell/AppContext";

interface ConfDef {
  name: string; c: number; status: string; source: string; limit: string; upgrade: string; action: string | null;
}

const DEFS: ConfDef[] = [
  { name: "Air-side ROM", c: 60, status: "Synthetic baseline", source: "Distance-from-CRAC gradient seed (no CFD file loaded yet).", limit: "Spatial accuracy ±3°C. Not a full CFD field — a fast surrogate.", upgrade: "Load real CFD CSV → auto-calibrate the ROM.", action: "Load CFD data →" },
  { name: "Liquid hydraulics", c: 85, status: "Physics · Darcy-Weisbach", source: "Newton solver over the topology graph, analytical pressure-drop laws.", limit: "Pipe roughness & fitting K from spec, not measured. ±8% on absolute flow.", upgrade: "Field calibration against the CDU flow meter.", action: null },
  { name: "Cold plate thermal", c: 80, status: "Lumped RC · ε-NTU", source: "hA from datasheet, thermal mass from plate geometry.", limit: "Spatially uniform — in-plate hot spot unresolved, ±5°C.", upgrade: "3D cold-plate model (DiffLiquidTwin CP3D).", action: null },
  { name: "CDU / heat exchanger", c: 65, status: "Equivalent COP", source: "Manufacturer COP curve, simplified.", limit: "No chiller dynamics; facility water assumed constant at 15°C.", upgrade: "Connect BMS facility-water temperature.", action: "Connect BMS →" },
  { name: "Coupling · air ↔ liquid", c: 70, status: "Explicit weak coupling", source: "One-way per step: liquid solve first, then air residual.", limit: "No inner iteration between subsystems within a step.", upgrade: "Multi-iteration coupling (future).", action: null },
  { name: "PUE / WUE", c: 75, status: "Simplified facility", source: "IT + pump + CRAC fan + COP rejection model.", limit: "Excludes lighting, UPS losses, raised-floor fan losses.", upgrade: "Add facility power-meter telemetry.", action: "Connect BMS →" },
];

function tone(c: number): [string, string, string] {
  return c >= 80
    ? ["var(--success)", "var(--success-fg)", "var(--success-soft)"]
    : c >= 60
    ? ["var(--warning)", "var(--warning-fg)", "var(--warning-soft)"]
    : ["var(--error)", "var(--error-fg)", "var(--error-soft)"];
}

export function Ext4Confidence() {
  const { setView } = useApp();
  return (
    <section style={{ padding: "24px 28px 48px", maxWidth: 1000 }}>
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>EXT-4 · Trust</div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700, letterSpacing: "-.02em", color: "var(--text)", margin: "8px 0 0" }}>Model confidence</h1>
      </div>

      <div style={{ display: "flex", gap: 11, padding: "13px 16px", borderRadius: 12, background: "var(--info-soft)", border: "1px solid var(--info)", marginBottom: 18 }}>
        <span style={{ color: "var(--info-fg)", fontSize: 14, flex: "0 0 auto" }}>ℹ</span>
        <span style={{ fontSize: 13, color: "var(--text)", lineHeight: 1.55 }}>Results from this sandbox are approximations for trend analysis and control-strategy validation. They are <b>not</b> equivalent to a full CFD verification result.</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {DEFS.map((r) => {
          const [col, fg, soft] = tone(r.c);
          return (
            <div key={r.name} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "18px 20px", display: "grid", gridTemplateColumns: "268px 1fr", gap: 24 }}>
              <div>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 23, padding: "0 10px", borderRadius: 999, background: soft, color: fg, fontFamily: "var(--font-sans)", fontSize: 11, fontWeight: 700 }}>
                  <span style={{ width: 7, height: 7, borderRadius: 999, background: col }} />{r.status}
                </span>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text)", margin: "11px 0 12px" }}>{r.name}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ flex: 1, height: 8, borderRadius: 999, background: "var(--surface-sunken)", overflow: "hidden" }}>
                    <div style={{ width: r.c + "%", height: "100%", borderRadius: 999, background: col, transition: "width .4s var(--ease-out)" }} />
                  </div>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 700, color: fg }}>{r.c}%</span>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                {([["Source", r.source], ["Limitation", r.limit], ["Upgrade", r.upgrade]] as const).map(([label, text]) => (
                  <div key={label} style={{ display: "grid", gridTemplateColumns: "84px 1fr", gap: 12 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--text-tertiary)", paddingTop: 1 }}>{label}</span>
                    <span style={{ fontSize: "12.5px", color: "var(--text-secondary)", lineHeight: 1.5 }}>{text}</span>
                  </div>
                ))}
                {r.action && (
                  <button onClick={() => setView("ext6")} style={{ alignSelf: "flex-start", marginTop: 3, height: 30, padding: "0 13px", border: "1px solid var(--primary)", borderRadius: 8, background: "var(--primary-soft)", color: "var(--primary)", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: "11.5px", fontWeight: 700 }}>{r.action}</button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 16, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "18px 20px", display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ flex: "0 0 auto" }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>Overall system confidence</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 6 }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 30, fontWeight: 700, color: "var(--warning-fg)" }}>72%</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--warning-fg)" }}>Moderate</span>
          </div>
        </div>
        <div style={{ flex: 1, height: 10, borderRadius: 999, background: "var(--surface-sunken)", overflow: "hidden" }}>
          <div style={{ width: "72%", height: "100%", borderRadius: 999, background: "var(--warning)" }} />
        </div>
        <div style={{ flex: "0 0 250px", fontSize: "11.5px", color: "var(--text-tertiary)", lineHeight: 1.5 }}>Use for: trend direction, control-strategy testing, hotspot-risk ranking. Not for: absolute PUE SLA reporting or safety certification.</div>
      </div>
    </section>
  );
}
