// EXT-5 · Integrity — config validation with auto-fix.
// Faithful port of `viewExt5` + ext5Vals() + CFG_SECTIONS.
import React from "react";
import { useApp } from "../shell/AppContext";

type Sev = "ok" | "warn" | "error";
interface Check { id: string; sev: Sev; text: string; fix?: string; }
interface CfgSection { id: string; name: string; count: string; checks: Check[]; }

const CFG_SECTIONS: CfgSection[] = [
  { id: "metadata", name: "metadata", count: "4 fields", checks: [
    { id: "m1", sev: "ok", text: "name, site, version present" },
    { id: "m2", sev: "ok", text: "schema_version 2.1 supported" }] },
  { id: "geometry", name: "room_geometry", count: "3 fields", checks: [
    { id: "g1", sev: "ok", text: "dimensions 12.0 × 8.0 × 3.2 m valid" },
    { id: "g2", sev: "warn", text: "crac_units[1].position outside room bounds (x=12.8 > 12.0)", fix: "Clamp x to 11.6 m (0.4 m clearance)" }] },
  { id: "servers", name: "servers", count: "64 racks", checks: [
    { id: "s1", sev: "ok", text: "64 racks · 8 servers each · IDs unique" },
    { id: "s2", sev: "error", text: "rack B-03 nominal_power 52 kW > rack frame rating 45 kW", fix: "Cap nominal_power at 45 kW" },
    { id: "s3", sev: "warn", text: "rack B-03 missing coverage field — defaulting to 0.8", fix: "Insert coverage: 0.80" }] },
  { id: "liquid", name: "liquid_topology", count: "graph", checks: [
    { id: "l1", sev: "ok", text: "CDU → manifold → 64 cold plates · graph connected" },
    { id: "l2", sev: "error", text: "valve V2 references cold_plate CP-R2-X (undefined node)", fix: "Re-point V2 → CP-R2 (nearest match)" },
    { id: "l3", sev: "ok", text: "no cycles · single source (CDU-01)" }] },
  { id: "safety", name: "safety_limits", count: "5 limits", checks: [
    { id: "f1", sev: "ok", text: "cold_plate_max 60°C, air_inlet_max 32°C in range" },
    { id: "f2", sev: "warn", text: "coolant_return_max 48°C > recommended 45°C", fix: "Lower to 45°C" }] },
];

const SEV_TONE: Record<Sev, [string, string]> = {
  ok: ["var(--success)", "var(--success-fg)"],
  warn: ["var(--warning)", "var(--warning-fg)"],
  error: ["var(--error)", "var(--error-fg)"],
};

export function Ext5Config() {
  const { setView } = useApp();
  const [fixed, setFixed] = React.useState<Record<string, boolean>>({});

  let errs = 0, warns = 0;
  const sections = CFG_SECTIONS.map((sec) => {
    let secSev: Sev = "ok";
    const checks = sec.checks.map((c) => {
      const isFixed = !!fixed[c.id];
      const sev: Sev = isFixed ? "ok" : c.sev;
      if (sev === "error") { errs++; secSev = "error"; }
      else if (sev === "warn") { warns++; if (secSev !== "error") secSev = "warn"; }
      const [dot, fg] = SEV_TONE[sev];
      return {
        id: c.id, dot, fg, text: isFixed ? c.text.split("—")[0].trim() : c.text,
        fixed: isFixed, hasFix: !!c.fix && !isFixed, fix: c.fix,
        icon: sev === "ok" ? "✓" : sev === "warn" ? "!" : "×",
      };
    });
    const [sdot, sfg] = SEV_TONE[secSev];
    return {
      id: sec.id, name: sec.name, count: sec.count, checks, dot: sdot, fg: sfg,
      statusLabel: secSev === "ok" ? "Pass" : secSev === "warn" ? "Review" : "Fail",
    };
  });
  const valid = errs === 0;

  const fixOne = (id: string) => setFixed((s) => ({ ...s, [id]: true }));
  const fixAll = () => {
    const all: Record<string, boolean> = {};
    CFG_SECTIONS.forEach((s) => s.checks.forEach((c) => { if (c.fix) all[c.id] = true; }));
    setFixed(all);
  };

  const bannerStyle: React.CSSProperties = {
    display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", borderRadius: 14, marginBottom: 18,
    background: valid ? "var(--success-soft)" : "var(--error-soft)", border: `1px solid ${valid ? "var(--success)" : "var(--error)"}`,
  };
  const loadStyle: React.CSSProperties = {
    height: 38, padding: "0 20px", border: "none", borderRadius: 9, cursor: valid ? "pointer" : "not-allowed",
    fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 700,
    background: valid ? "var(--primary)" : "var(--surface-sunken)", color: valid ? "var(--text-on-primary)" : "var(--text-disabled)",
  };

  return (
    <section style={{ padding: "24px 28px 48px", maxWidth: 980 }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>EXT-5 · Integrity</div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700, letterSpacing: "-.02em", color: "var(--text)", margin: "8px 0 0" }}>Config validation</h1>
      </div>

      <div style={bannerStyle}>
        <span style={{ width: 11, height: 11, borderRadius: 999, flex: "0 0 auto", background: valid ? "var(--success)" : "var(--error)" }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: "13.5px", fontWeight: 700, color: valid ? "var(--success-fg)" : "var(--error-fg)" }}>
            {valid ? "Configuration valid — safe to load" : `${errs} error${errs !== 1 ? "s" : ""} · ${warns} warning${warns !== 1 ? "s" : ""} — resolve errors before loading`}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
            {valid ? "All sections pass integrity checks. The model can be instantiated." : "Auto-fix is available for each finding. Errors block loading; warnings do not."}
          </div>
        </div>
        <button onClick={fixAll} style={{ flex: "0 0 auto", height: 32, padding: "0 14px", border: "1px solid var(--border-strong)", borderRadius: 8, background: "var(--surface)", color: "var(--text)", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: 12, fontWeight: 600 }}>Auto-fix all</button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {sections.map((s) => (
          <div key={s.id} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 11, padding: "13px 18px", borderBottom: "1px solid var(--divider)", background: "var(--surface-sunken)" }}>
              <span style={{ width: 8, height: 8, borderRadius: 999, background: s.dot }} />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 700, color: "var(--text)" }}>{s.name}</span>
              <span style={{ fontSize: 11, color: "var(--text-tertiary)" }}>{s.count}</span>
              <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 700, color: s.fg }}>{s.statusLabel}</span>
            </div>
            <div style={{ padding: "6px 18px 10px" }}>
              {s.checks.map((c) => (
                <div key={c.id} style={{ display: "flex", alignItems: "flex-start", gap: 11, padding: "9px 0", borderBottom: "1px solid var(--divider)" }}>
                  <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 18, height: 18, borderRadius: 999, flex: "0 0 18px", marginTop: 1, background: `color-mix(in srgb, ${c.dot} 16%, transparent)`, color: c.fg, fontSize: 11, fontWeight: 700 }}>{c.icon}</span>
                  <span style={{ flex: 1, fontSize: "12.5px", color: "var(--text-secondary)", lineHeight: 1.5 }}>{c.text}</span>
                  {c.hasFix && (
                    <button onClick={() => fixOne(c.id)} title={c.fix} style={{ flex: "0 0 auto", height: 26, padding: "0 11px", border: "1px solid var(--primary)", borderRadius: 7, background: "var(--primary-soft)", color: "var(--primary)", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: 11, fontWeight: 700 }}>Auto-fix</button>
                  )}
                  {c.fixed && <span style={{ flex: "0 0 auto", fontSize: 11, fontWeight: 700, color: "var(--success-fg)" }}>✓ Fixed</span>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 14 }}>
        <button onClick={() => { if (valid) setView("engine"); }} style={loadStyle}>Load model into engine →</button>
        <span style={{ fontSize: 12, color: "var(--text-tertiary)" }}><b style={{ color: "var(--error-fg)" }}>{errs}</b> errors · <b style={{ color: "var(--warning-fg)" }}>{warns}</b> warnings remaining</span>
      </div>
    </section>
  );
}
