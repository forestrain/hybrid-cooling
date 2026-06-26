/* Combined sandbox bundle — boot-guarded single unit for offline standalone */
function __engineBoot() {
  if (!(window.React && window.ReactDOM && window.HybridSim && window.RedDotAIDesignSystem_436b3f && document.getElementById("root"))) {
    return window.setTimeout(__engineBoot, 20);
  }
  if (window.__engineBooted) { return; }
  window.__engineBooted = true;

/* ===== scene.jsx ===== */
{
/* ============================================================================
 * DatacenterScene — SVG isometric stand-in for the Three.js viewport.
 * Renders 2×4 racks as 3D boxes with thermography front faces, an air-temp
 * point cloud, an optional slice plane, and a hover/selected rack. Phase flags
 * gate which layers are visible (geometry / air field / liquid loop / slice).
 * ========================================================================== */
const { tempColor } = window.HybridSim;

// iso projection: world (gx,gy,gz) → screen
const TW = 116, TH = 60, ZH = 150;     // tile width/height, rack height px
function iso(gx, gy, gz, ox, oy) {
  return {
    x: ox + (gx - gy) * (TW / 2),
    y: oy + (gx + gy) * (TH / 2) - gz * ZH,
  };
}

function RackBox({ rack, state, ox, oy, selected, hovered, onSelect, onHover, showThermo }) {
  const gx = rack.gx, gy = rack.row * 1.35;
  const out = state ? state.rackOut[rack.id] : null;
  const inlet = state ? state.airInlet[rack.id] : 22;

  // 4 base corners + top
  const b00 = iso(gx, gy, 0, ox, oy);
  const b10 = iso(gx + 0.82, gy, 0, ox, oy);
  const b11 = iso(gx + 0.82, gy + 0.82, 0, ox, oy);
  const b01 = iso(gx, gy + 0.82, 0, ox, oy);
  const t00 = iso(gx, gy, 1, ox, oy);
  const t10 = iso(gx + 0.82, gy, 1, ox, oy);
  const t11 = iso(gx + 0.82, gy + 0.82, 1, ox, oy);
  const t01 = iso(gx, gy + 0.82, 1, ox, oy);

  const poly = (pts) => pts.map((p) => `${p.x},${p.y}`).join(" ");
  const topColor = showThermo && out ? tempColor(out.tPlate) : "#1d2433";
  const leftBase = "#10141d", rightBase = "#161c28";

  // front (right-facing) face split into 8 server slots, thermography
  const slots = [];
  if (showThermo && out) {
    for (let u = 0; u < 8; u++) {
      const z0 = u / 8, z1 = (u + 1) / 8;
      const s0 = iso(gx + 0.82, gy, z0, ox, oy);
      const s1 = iso(gx + 0.82, gy + 0.82, z0, ox, oy);
      const s2 = iso(gx + 0.82, gy + 0.82, z1, ox, oy);
      const s3 = iso(gx + 0.82, gy, z1, ox, oy);
      // server temp: blend plate + inlet, hotter near middle
      const heat = out.tPlate * 0.5 + inlet * 0.5 + (u === 4 ? out.qAir / 2400 : 0);
      slots.push(<polygon key={u} points={poly([s0, s1, s2, s3])} fill={tempColor(heat)} stroke="rgba(0,0,0,0.25)" strokeWidth="0.5" />);
    }
  }

  const ring = selected ? "var(--primary)" : hovered ? "rgba(169,179,255,0.6)" : "transparent";

  return (
    <g style={{ cursor: "pointer" }}
       onMouseEnter={() => onHover(rack.id)} onMouseLeave={() => onHover(null)}
       onClick={() => onSelect(rack.id)}>
      {/* left face */}
      <polygon points={poly([b00, b01, t01, t00])} fill={leftBase} stroke="#0a0d13" strokeWidth="1" />
      {/* right/front face */}
      <polygon points={poly([b01, b11, t11, t01])} fill={showThermo ? "none" : rightBase} stroke="#0a0d13" strokeWidth="1" />
      {slots}
      <polygon points={poly([b01, b11, t11, t01])} fill="none" stroke={ring} strokeWidth="2" />
      {/* top */}
      <polygon points={poly([t00, t10, t11, t01])} fill={topColor} stroke="#0a0d13" strokeWidth="1" opacity={showThermo ? 0.92 : 1} />
      {/* label */}
      <text x={(b01.x + b11.x) / 2} y={b11.y + 14} textAnchor="middle"
        fontFamily="var(--font-mono)" fontSize="10"
        fill={selected ? "var(--primary)" : "var(--text-tertiary)"}>{rack.id}</text>
    </g>
  );
}

function DatacenterScene({ state, control, points, flags, selected, hovered, onSelect, onHover }) {
  const W = 880, H = 560;
  const ox = W / 2 - 40, oy = 150;
  const racks = window.HybridSim.RACKS;

  // draw order: back rows first (painter's algorithm by gx+gy)
  const ordered = [...racks].sort((a, b) => (a.gx + a.row * 1.35) - (b.gx + b.row * 1.35));

  // hall floor
  const f00 = iso(-0.3, -0.3, 0, ox, oy), f10 = iso(4.1, -0.3, 0, ox, oy);
  const f11 = iso(4.1, 2.5, 0, ox, oy), f01 = iso(-0.3, 2.5, 0, ox, oy);
  const fp = [f00, f10, f11, f01].map((p) => `${p.x},${p.y}`).join(" ");

  // air points projected + colored
  const projPts = flags.air ? points.map((p) => {
    const s = iso(p.gx, p.gy * 1.35, 0.15 + p.gz * 0.9, ox, oy);
    const t = window.HybridSim.sampleAir(state, control, p.gx, p.gy * 1.35, p.gz);
    return { x: s.x, y: s.y, depth: p.gx + p.gy, t };
  }).sort((a, b) => a.depth - b.depth) : [];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ display: "block" }}>
      <defs>
        <radialGradient id="hallGlow" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#0c1119" />
          <stop offset="100%" stopColor="#020304" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width={W} height={H} fill="url(#hallGlow)" />

      {/* floor grid */}
      <polygon points={fp} fill="#0a0e15" stroke="#1b2230" strokeWidth="1" />
      {[0, 1, 2, 3, 4].map((g) => {
        const a = iso(g, -0.3, 0, ox, oy), b = iso(g, 2.5, 0, ox, oy);
        return <line key={"gx" + g} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#141a25" strokeWidth="1" />;
      })}
      {[-0.3, 0.55, 1.4, 2.5].map((g, i) => {
        const a = iso(-0.3, g, 0, ox, oy), b = iso(4.1, g, 0, ox, oy);
        return <line key={"gy" + i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#141a25" strokeWidth="1" />;
      })}

      {/* CRAC unit marker (corner) */}
      {flags.air && (() => {
        const c = iso(-0.15, 2.7, 0.0, ox, oy);
        return <g>
          <rect x={c.x - 26} y={c.y - 44} width="52" height="44" rx="3" fill="#11203a" stroke="var(--viz-liquid)" strokeWidth="1" />
          <text x={c.x} y={c.y - 20} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="8" fill="var(--viz-liquid)">CRAC</text>
          <text x={c.x} y={c.y - 9} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="8" fill="var(--text-secondary)">{control.cracSetpoint.toFixed(0)}°C</text>
        </g>;
      })()}

      {/* air point cloud */}
      {projPts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="2.4" fill={tempColor(p.t)} opacity="0.62" />
      ))}

      {/* slice plane */}
      {flags.air && flags.slice && (() => {
        const sy = 1.0;
        const a = iso(-0.3, sy, 0, ox, oy), b = iso(4.1, sy, 0, ox, oy);
        const c = iso(4.1, sy, 1, ox, oy), d = iso(-0.3, sy, 1, ox, oy);
        return <polygon points={[a, b, c, d].map((p) => `${p.x},${p.y}`).join(" ")}
          fill="rgba(169,179,255,0.10)" stroke="var(--primary)" strokeWidth="1" strokeDasharray="4 3" />;
      })()}

      {/* racks */}
      {ordered.map((r) => (
        <RackBox key={r.id} rack={r} state={state} ox={ox} oy={oy}
          selected={selected === r.id} hovered={hovered === r.id}
          onSelect={onSelect} onHover={onHover}
          showThermo={flags.thermo && !!state} />
      ))}

      {/* CDU / liquid loop markers */}
      {flags.liquid && (() => {
        const c = iso(4.3, 1.0, 0.0, ox, oy);
        return <g>
          <rect x={c.x - 14} y={c.y - 60} width="34" height="60" rx="4" fill="#0e1b2a" stroke="var(--viz-liquid)" strokeWidth="1.5" />
          <text x={c.x + 3} y={c.y - 32} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" fill="var(--viz-liquid)">CDU</text>
          {state && <text x={c.x + 3} y={c.y - 18} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="8" fill="var(--text-secondary)">{state.metrics.cduSupply.toFixed(0)}/{state.metrics.cduReturn.toFixed(0)}</text>}
        </g>;
      })()}
    </svg>
  );
}

window.DatacenterScene = DatacenterScene;

}

/* ===== controls.jsx ===== */
{
/* ============================================================================
 * Left control panel + shared control widgets (sliders, toggles, section).
 * Drives the simulation control state. Phase flags gate which groups appear.
 * ========================================================================== */
const { Switch, Badge } = window.RedDotAIDesignSystem_436b3f;

function Section({ title, hint, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-tertiary)", whiteSpace: "nowrap" }}>{title}</span>
        {hint}
      </div>
      {children}
    </div>
  );
}

function Slider({ label, value, min, max, step, unit, onChange, accent = "var(--primary)", fmt }) {
  const pct = ((value - min) / (max - min)) * 100;
  const show = fmt ? fmt(value) : value;
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 5 }}>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{label}</span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", fontWeight: 600, color: "var(--text)", whiteSpace: "nowrap" }}>{show}<span style={{ color: "var(--text-tertiary)", marginLeft: 2 }}>{unit}</span></span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{
          width: "100%", height: 4, appearance: "none", WebkitAppearance: "none",
          borderRadius: 999, outline: "none", cursor: "pointer",
          background: `linear-gradient(90deg, ${accent} ${pct}%, var(--surface-sunken) ${pct}%)`,
        }} />
    </div>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0" }}>
      <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.8125rem", color: "var(--text)" }}>{label}</span>
      <Switch checked={checked} onChange={onChange} />
    </div>
  );
}

function LeftPanel({ control, setControl, flags, viz, setViz, selected, phase, state }) {
  const racks = window.HybridSim.RACKS;
  const setLoad = (id, v) => setControl((c) => ({ ...c, loads: { ...c.loads, [id]: v } }));
  const setCov = (id, v) => setControl((c) => ({ ...c, coverage: { ...c.coverage, [id]: v } }));
  const setValve = (id, v) => setControl((c) => ({ ...c, valves: { ...c.valves, [id]: v } }));
  const meanValve = () => {
    const vals = Object.values(control.valves || {});
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 1;
  };
  const setAllValves = (v) => {
    const valves = {}; racks.forEach((r) => (valves[r.id] = v));
    setControl((c) => ({ ...c, valves }));
  };
  const globalLoad = () => {
    const vals = Object.values(control.loads);
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };
  const setGlobalLoad = (v) => {
    const loads = {}; racks.forEach((r) => (loads[r.id] = v));
    setControl((c) => ({ ...c, loads }));
  };

  return (
    <aside style={{ width: 280, flex: "0 0 280px", background: "var(--surface)", borderRight: "1px solid var(--border)", padding: "16px 16px 24px", overflowY: "auto", boxSizing: "border-box" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.8125rem", fontWeight: 700, color: "var(--text)" }}>Controls</span>
        <Badge tone="neutral" dot={false} size="sm">{phase.tag}</Badge>
      </div>

      {flags.loads && (
        <Section title="Server load">
          <Slider label="All racks" value={globalLoad()} min={0} max={1} step={0.01} unit="%"
            onChange={setGlobalLoad} fmt={(v) => Math.round(v * 100)} />
          <div style={{ height: 1, background: "var(--divider)", margin: "8px 0 12px" }} />
          {racks.map((r) => (
            <Slider key={r.id} label={r.id} value={control.loads[r.id]} min={0} max={1} step={0.01} unit="%"
              accent={selected === r.id ? "var(--primary)" : "var(--viz-air)"}
              onChange={(v) => setLoad(r.id, v)} fmt={(v) => Math.round(v * 100)} />
          ))}
        </Section>
      )}

      {flags.liquid && (
        <Section title="Liquid loop" hint={<Badge tone="info" dot={false} size="sm">CDU-1</Badge>}>
          <Slider label="Pump RPM" value={control.pump} min={0.2} max={1} step={0.01} unit="%"
            accent="var(--viz-liquid)" onChange={(v) => setControl((c) => ({ ...c, pump: v }))} fmt={(v) => Math.round(v * 100)} />
          {flags.valve && (
            <Slider label="All branch valves" value={meanValve()} min={0.1} max={1} step={0.01} unit="%"
              accent="var(--viz-liquid)" onChange={setAllValves} fmt={(v) => Math.round(v * 100)} />
          )}
          <Slider label="CDU supply temp" value={control.cduSupply} min={12} max={28} step={0.5} unit="°C"
            accent="var(--viz-cool)" onChange={(v) => setControl((c) => ({ ...c, cduSupply: v }))} fmt={(v) => v.toFixed(1)} />
        </Section>
      )}

      {flags.air && (
        <Section title="Air side">
          <Slider label="CRAC setpoint" value={control.cracSetpoint} min={16} max={28} step={0.5} unit="°C"
            accent="var(--viz-cool)" onChange={(v) => setControl((c) => ({ ...c, cracSetpoint: v }))} fmt={(v) => v.toFixed(1)} />
        </Section>
      )}

      {(flags.coverage || (flags.valve && selected)) && (
        <Section title="Rack detail" hint={selected ? <Badge tone="primary" dot={false} size="sm">{selected}</Badge> : null}>
          {selected ? (
            <React.Fragment>
              {flags.coverage && (
                <Slider label="Liquid coverage target" value={control.coverage[selected]} min={0} max={1} step={0.01} unit="%"
                  accent="var(--primary)" onChange={(v) => setCov(selected, v)} fmt={(v) => Math.round(v * 100)} />
              )}
              {flags.valve && (
                <Slider label="Branch valve" value={(control.valves && control.valves[selected]) ?? 1} min={0.1} max={1} step={0.01} unit="%"
                  accent="var(--viz-liquid)" onChange={(v) => setValve(selected, v)} fmt={(v) => Math.round(v * 100)} />
              )}
              {state && state.rackOut[selected] && (
                <div style={{ display: "flex", gap: 14, marginTop: 4, padding: "8px 10px", borderRadius: 8, background: "var(--surface-sunken)", border: "1px solid var(--border)" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.625rem", color: "var(--text-secondary)" }}>flow <b style={{ color: "var(--text)" }}>{(state.rackOut[selected].mdot * 1000).toFixed(0)}</b> g/s</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.625rem", color: "var(--text-secondary)" }}>plate <b style={{ color: "var(--text)" }}>{state.rackOut[selected].tPlate.toFixed(0)}</b>°C</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.625rem", color: "var(--text-secondary)" }}>cov <b style={{ color: "var(--text)" }}>{Math.round(state.rackOut[selected].coverageActual * 100)}</b>%</span>
                </div>
              )}
            </React.Fragment>
          ) : (
            <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "var(--text-tertiary)", lineHeight: 1.5 }}>
              Click a rack in the viewport to balance its branch valve and liquid coverage target.
            </p>
          )}
        </Section>
      )}

      <Section title="Visualization">
        <Toggle label="Geometry" checked={viz.geometry} onChange={(v) => setViz((s) => ({ ...s, geometry: v }))} />
        {flags.air && <Toggle label="Air field" checked={viz.air} onChange={(v) => setViz((s) => ({ ...s, air: v }))} />}
        {flags.air && <Toggle label="Slice plane" checked={viz.slice} onChange={(v) => setViz((s) => ({ ...s, slice: v }))} />}
        {flags.liquid && <Toggle label="Liquid loop" checked={viz.liquid} onChange={(v) => setViz((s) => ({ ...s, liquid: v }))} />}
        {flags.thermo && <Toggle label="Thermography" checked={viz.thermo} onChange={(v) => setViz((s) => ({ ...s, thermo: v }))} />}
      </Section>
    </aside>
  );
}

window.LeftPanel = LeftPanel;
window.SandboxUI = { Section, Slider, Toggle };

}

/* ===== dashboard.jsx ===== */
{
/* ============================================================================
 * Right dashboard panel — PUE/WUE gauges, supply/return/CDU ΔT, liquid/air
 * split bar, cooling margin, rolling history chart, alarm panel.
 * ========================================================================== */
const { Badge: DBadge } = window.RedDotAIDesignSystem_436b3f;

function Gauge({ label, value, min, max, unit, good, color = "var(--primary)" }) {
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

function MetricRow({ k, v, unit, tone }) {
  const col = tone === "warn" ? "var(--warning-fg)" : tone === "error" ? "var(--error-fg)" : tone === "ok" ? "var(--success-fg)" : "var(--text)";
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "5px 0" }}>
      <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{k}</span>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.8125rem", fontWeight: 600, color: col }}>{v}<span style={{ color: "var(--text-tertiary)", marginLeft: 3, fontWeight: 400 }}>{unit}</span></span>
    </div>
  );
}

function SplitBar({ liquid, air }) {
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

function RollingChart({ history }) {
  const W = 268, H = 70, pad = 4;
  if (history.length < 2) return <div style={{ height: H, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-sans)", fontSize: "0.6875rem", color: "var(--text-tertiary)" }}>Collecting…</div>;
  const series = [
    { key: "tMaxAir", color: "var(--viz-crit)" },
    { key: "plateMax", color: "var(--viz-liquid)" },
  ];
  const all = history.flatMap((h) => [h.tMaxAir, h.plateMax]);
  const min = Math.min(...all) - 1, max = Math.max(...all) + 1, range = max - min || 1;
  const x = (i) => pad + (i / (history.length - 1)) * (W - pad * 2);
  const y = (v) => pad + (1 - (v - min) / range) * (H - pad * 2);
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

function RightPanel({ state, history, flags }) {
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

window.RightPanel = RightPanel;

}

/* ===== hud.jsx ===== */
{
/* ============================================================================
 * Bottom HUD (playback + speed + sim clock), solver status bar, and the
 * floating 2D liquid-loop diagram (CDU → manifold → cold plates → return).
 * ========================================================================== */
const { Button: HButton } = window.RedDotAIDesignSystem_436b3f;
const { tempColor: hcTempColor } = window.HybridSim;

function fmtClock(s) {
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function StatusChip({ label, status }) {
  const map = {
    converged: { c: "var(--success)", t: "Converged" }, ok: { c: "var(--success)", t: "OK" },
    warning: { c: "var(--warning)", t: "Warning" }, fallback: { c: "var(--warning)", t: "Fallback" },
    failed: { c: "var(--error)", t: "Failed" }, idle: { c: "var(--text-tertiary)", t: "Idle" },
  };
  const s = map[status] || map.idle;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.6875rem", color: "var(--text-tertiary)" }}>{label}</span>
      <span style={{ width: 6, height: 6, borderRadius: 999, background: s.c }} />
      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.6875rem", fontWeight: 600, color: "var(--text-secondary)" }}>{s.t}</span>
    </span>
  );
}

function HUD({ running, onToggle, onStep, onReset, speed, setSpeed, clock, solver, flags, latency, wsLive }) {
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
function Valve({ cx, cy, open, vertical }) {
  // bowtie isolation-valve symbol; fades + outlines when throttled
  const s = 5;
  const pts = vertical
    ? `${cx - s},${cy - s} ${cx + s},${cy - s} ${cx - s},${cy + s} ${cx + s},${cy + s}`
    : `${cx - s},${cy - s} ${cx - s},${cy + s} ${cx + s},${cy - s} ${cx + s},${cy + s}`;
  const col = open > 0.85 ? "var(--viz-cool)" : open > 0.4 ? "var(--viz-warn)" : "var(--viz-crit)";
  return <polygon points={pts} fill={open > 0.15 ? col : "none"} stroke={col} strokeWidth="1" opacity={0.4 + open * 0.6} />;
}

function LiquidDiagram({ state, control, full, onClose }) {
  const racks = window.HybridSim.RACKS;
  const [mode, setMode] = React.useState("loop");   // "loop" | "pid"
  const m = state.metrics;
  const pid = mode === "pid";
  const W = pid ? 384 : 352;
  const plateTop = 60, plateGap = 18;
  const plateBot = plateTop + (racks.length - 1) * plateGap;
  const cduY = plateBot + 26;                        // CDU heat-exchanger band
  const primY = cduY + 50;                           // primary loop band
  const H = pid ? primY + 56 : cduY + 34;
  const supX = 38, retX = W - 38;
  const plateY = (i) => plateTop + i * plateGap;
  const supCol = hcTempColor(m.cduSupply), retCol = hcTempColor(m.cduReturn);

  const Seg = ({ id, label }) => (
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

window.HUD = HUD;
window.LiquidDiagram = LiquidDiagram;

}

/* ===== datapanel.jsx ===== */
{
/* ============================================================================
 * Data Sources panel — makes the "load-once" inputs explicit, answering where
 * the DC hall floor plan (geometry) and the CDU primary/secondary P&ID
 * (liquid_topology) are loaded from. Mirrors PLAN.md's REST contract:
 *   GET /api/geometry/scene      → {boxes, hall}      (floor plan, load once)
 *   GET /api/air/points/static   → {count, positions} (load once)
 *   GET /api/liquid/topology     → {nodes, edges}     (P&ID, load once)
 *   POST /api/config/upload      → replace hybrid_dc_demo.json
 * ========================================================================== */
const { Badge: DSBadge, Button: DSButton } = window.RedDotAIDesignSystem_436b3f;

function SourceRow({ icon, name, sub, endpoint, section, status, onView, viewable }) {
  const st = status === "loaded"
    ? { tone: "success", t: "Loaded" }
    : status === "pending" ? { tone: "warning", t: "Not loaded" } : { tone: "neutral", t: "—" };
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 14px", borderBottom: "1px solid var(--divider)" }}>
      <div style={{ width: 30, height: 30, flex: "0 0 auto", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface-sunken)", border: "1px solid var(--border)", fontSize: 15, color: "var(--primary)" }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.8125rem", fontWeight: 700, color: "var(--text)", whiteSpace: "nowrap" }}>{name}</span>
          <DSBadge tone={st.tone} size="sm" dot={status === "loaded"}>{st.t}</DSBadge>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.5625rem", color: "var(--text-tertiary)", marginLeft: "auto" }}>{section}</span>
        </div>
        <p style={{ margin: "3px 0 6px", fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "var(--text-secondary)", lineHeight: 1.45 }}>{sub}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <code style={{ fontFamily: "var(--font-mono)", fontSize: "0.625rem", color: "var(--viz-liquid)", background: "var(--surface-sunken)", padding: "2px 6px", borderRadius: 4, border: "1px solid var(--border)" }}>{endpoint}</code>
          {viewable && <DSButton variant="ghost" size="sm" onClick={onView}>View →</DSButton>}
        </div>
      </div>
    </div>
  );
}

function DataSourcesPanel({ phase, onClose, onShowDiagram, hall }) {
  const f = phase.flags;
  return (
    <div style={{ position: "absolute", inset: 0, background: "rgba(2,3,4,0.55)", backdropFilter: "blur(1px)", zIndex: 20, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 560, maxHeight: "86%", display: "flex", flexDirection: "column", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-xl)", boxShadow: "var(--shadow-overlay)", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 18px", borderBottom: "1px solid var(--border)" }}>
          <div>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.9375rem", fontWeight: 700, color: "var(--text)" }}>Data sources</div>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: 1 }}>Loaded once from <code style={{ fontFamily: "var(--font-mono)", fontSize: "0.6875rem", color: "var(--viz-liquid)" }}>hybrid_dc_demo.json</code> over REST — never re-fetched on control changes.</div>
          </div>
          <span onClick={onClose} style={{ cursor: "pointer", color: "var(--text-tertiary)", fontSize: 18, lineHeight: 1, marginLeft: "auto" }}>✕</span>
        </div>

        <div style={{ overflowY: "auto" }}>
          <SourceRow icon="▦" name="DC hall floor plan" section="geometry"
            sub={`Rack grid, hall bounds, CRAC placement — parsed by geometry_parser.py and built into the 3D scene graph. Current: ${hall}.`}
            endpoint="GET /api/geometry/scene" status="loaded" viewable />
          <SourceRow icon="◌" name="Air point-cloud positions" section="air_model"
            sub="Static sample positions for the air-temperature field. Loaded once; only colors update each frame from the ROM."
            endpoint="GET /api/air/points/static" status={f.air ? "loaded" : "pending"} />
          <SourceRow icon="◈" name="CDU primary / secondary P&ID" section="liquid_topology"
            sub="The liquid network: nodes + edges for pump, CDU heat exchanger, manifolds, per-branch valves and cold plates — drives the 2D loop diagram. Same edge-list schema as DiffLiquidTwin's liquid_dc_v2.json."
            endpoint="GET /api/liquid/topology" status={f.liquid ? "loaded" : "pending"} viewable={f.diagram} onView={onShowDiagram} />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 18px", borderTop: "1px solid var(--border)", background: "var(--surface-sunken)" }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.8125rem", fontWeight: 700, color: "var(--text)" }}>Replace configuration</div>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: "0.6875rem", color: "var(--text-secondary)" }}>Upload a new floor plan + topology bundle{f.upload ? "" : " — available from Phase 6"}.</div>
          </div>
          <code style={{ fontFamily: "var(--font-mono)", fontSize: "0.625rem", color: "var(--viz-liquid)" }}>POST /api/config/upload</code>
          <DSButton variant={f.upload ? "primary" : "secondary"} size="sm" disabled={!f.upload}>Upload config</DSButton>
        </div>
      </div>
    </div>
  );
}

window.DataSourcesPanel = DataSourcesPanel;

}

/* ===== app.jsx ===== */
{
/* ============================================================================
 * Hybrid Cooling Digital Twin Sandbox — root app.
 * Phase navigator morphs the product shell through Phases 1→6 of PLAN.md.
 * The simulation (window.HybridSim) makes controls drive the thermal field for
 * real, demonstrating the causal chain pump→mdot→q_liquid→q_air→air field.
 * ========================================================================== */
const { Badge: ABadge, Button: AButton } = window.RedDotAIDesignSystem_436b3f;
const { LeftPanel, RightPanel, DatacenterScene, HUD, LiquidDiagram, DataSourcesPanel } = window;
const Sim = window.HybridSim;

const F = (o) => Object.assign({
  geometry: false, air: false, thermo: false, loads: false, liquid: false,
  valve: false, coverage: false, slice: false, metrics: false, liquidReadout: false,
  alarms: false, statusbar: false, ws: false, diagram: false, diagramFull: false,
  upload: false, resilience: false,
}, o);

const PHASES = [
  { id: "1", tag: "P0", days: "Days 1–2", name: "Static 3D scene",
    blurb: "Rack geometry, labels and orbit-camera. Positions load once over REST; nothing thermal yet.",
    done: "3D datacenter renders with rack boxes + labels; orbit controls work; static point positions loaded via REST.",
    flags: F({ geometry: true }) },
  { id: "2", tag: "P1", days: "Days 3–4", name: "Air-side ROM (CFD-based)",
    blurb: "CFD-derived reduced-order air model. Server-load sliders recolor the in-browser point cloud + rack thermography — no positions re-fetched.",
    done: "Changing a server load slider updates 3D point-cloud colors without re-fetching positions. Labeled “Synthetic CFD-like baseline”.",
    flags: F({ geometry: true, air: true, thermo: true, loads: true, slice: true, statusbar: true }) },
  { id: "3A", tag: "P2", days: "Days 5–6", name: "Liquid minimal closed loop",
    blurb: "Single pump + CDU + parallel cold plates. compute_heat_removal() gives q_liquid = min(target, capacity). Liquid loop schematic appears.",
    done: "Server-load change drives cold-plate temp + CDU return temp; q_liquid_actual = min(target, capacity) behaves correctly.",
    flags: F({ geometry: true, air: true, thermo: true, loads: true, liquid: true, coverage: true, slice: true, statusbar: true, liquidReadout: true, diagram: true }) },
  { id: "3B", tag: "P5", days: "Days 7–9", name: "Full hydraulic network",
    blurb: "NetworkX topology + Darcy-Weisbach + Newton solve. Valve control + per-plate flow rates exposed in the network schematic.",
    done: "pytest test_liquid_hydraulics passes — mass conservation at every junction; pressure drop matches Darcy-Weisbach hand calc.",
    flags: F({ geometry: true, air: true, thermo: true, loads: true, liquid: true, valve: true, coverage: true, slice: true, statusbar: true, liquidReadout: true, diagram: true, diagramFull: true }) },
  { id: "4", tag: "P3", days: "Days 10–12", name: "Weak coupling + WebSocket",
    blurb: "Full 8-step engine over a live WS stream. Reduce pump RPM → plate temp rises → air field warms proportionally. Reconnect re-fetches static data only.",
    done: "Browser receives sim_frame at cadence; reducing pump RPM raises plate temp and warms the air field proportionally.",
    flags: F({ geometry: true, air: true, thermo: true, loads: true, liquid: true, valve: true, coverage: true, slice: true, statusbar: true, liquidReadout: true, diagram: true, diagramFull: true, ws: true }) },
  { id: "5", tag: "P4", days: "Days 13–15", name: "Dashboard + controls + solver status",
    blurb: "PUE/WUE gauges, heat-split, cooling margin, rolling chart and the safety-limit alarm panel. Full control surface live.",
    done: "Changing pump RPM moves CDU ΔT in the dashboard; alarm fires when T_plate > cold_plate_max_c from safety_limits.",
    flags: F({ geometry: true, air: true, thermo: true, loads: true, liquid: true, valve: true, coverage: true, slice: true, statusbar: true, metrics: true, alarms: true, diagram: true, diagramFull: true, ws: true }) },
  { id: "6", tag: "P6", days: "Days 16–17", name: "Polish & resilience",
    blurb: "Config upload, point-cloud stride, and graceful solver-failure fallback (last frame preserved, status → “fallback”).",
    done: "Config upload works; solver convergence failure → fallback + solver_status.hydraulic = “fallback”; README quickstart shipped.",
    flags: F({ geometry: true, air: true, thermo: true, loads: true, liquid: true, valve: true, coverage: true, slice: true, statusbar: true, metrics: true, alarms: true, diagram: true, diagramFull: true, ws: true, upload: true, resilience: true }) },
];

function PhaseNav({ phase, setPhase }) {
  return (
    <div style={{ display: "flex", gap: 3, padding: 3, background: "var(--surface-sunken)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)" }}>
      {PHASES.map((p) => {
        const on = p.id === phase.id;
        return (
          <button key={p.id} onClick={() => setPhase(p)}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 30, padding: "0 11px",
              border: `1px solid ${on ? "var(--border)" : "transparent"}`, borderRadius: "var(--radius-md)",
              background: on ? "var(--surface)" : "transparent", boxShadow: on ? "var(--shadow-sm)" : "none",
              cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: "0.75rem", fontWeight: on ? 700 : 500,
              color: on ? "var(--text)" : "var(--text-secondary)", whiteSpace: "nowrap" }}>
            <span>Phase {p.id}</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.5625rem", fontWeight: 700, padding: "1px 4px", borderRadius: 4,
              background: on ? "var(--primary-soft-12)" : "transparent", color: on ? "var(--primary)" : "var(--text-tertiary)" }}>{p.tag}</span>
          </button>
        );
      })}
    </div>
  );
}

function App() {
  const [phase, setPhase] = React.useState(PHASES[5]);   // land on Phase 5 (full product)
  const flags = phase.flags;
  const [control, setControl] = React.useState(Sim.defaultControl);
  const [viz, setViz] = React.useState({ geometry: true, air: true, slice: false, liquid: true, thermo: true });
  const [selected, setSelected] = React.useState(null);
  const [hovered, setHovered] = React.useState(null);
  const [running, setRunning] = React.useState(false);
  const [speed, setSpeed] = React.useState(5);
  const [clock, setClock] = React.useState(360);
  const [history, setHistory] = React.useState([]);
  const [latency, setLatency] = React.useState(118);
  const [wsLive, setWsLive] = React.useState(false);
  const [diagramOpen, setDiagramOpen] = React.useState(true);
  const [forceFail, setForceFail] = React.useState(false);
  const [dataOpen, setDataOpen] = React.useState(false);
  const points = React.useMemo(() => Sim.makePoints(460), []);

  const state = React.useMemo(() => Sim.solve(control), [control]);

  // sim loop
  React.useEffect(() => {
    if (!running) { setWsLive(false); return; }
    setWsLive(flags.ws);
    const id = setInterval(() => {
      setClock((c) => c + 30 * (speed / 5));
      setHistory((h) => [...h, { tMaxAir: state.metrics.tMaxAir, plateMax: state.metrics.plateMax }].slice(-60));
      setLatency(105 + Math.round(Math.random() * 40));
    }, 1200 / (speed / 5));
    return () => clearInterval(id);
  }, [running, speed, state, flags.ws]);

  // effective viz gated by phase
  const sceneFlags = {
    air: flags.air && viz.air,
    thermo: flags.thermo && viz.thermo,
    liquid: flags.liquid && viz.liquid,
    slice: flags.air && viz.slice,
  };

  const solver = {
    hydraulic: forceFail ? "fallback" : (flags.liquid ? "converged" : "idle"),
    thermal: flags.liquid ? "ok" : "idle",
    air: flags.air ? "ok" : "idle",
  };

  const reset = () => { setControl(Sim.defaultControl()); setClock(360); setHistory([]); setSelected(null); setForceFail(false); };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "var(--bg)" }}>
      {/* Top bar */}
      <header style={{ flex: "0 0 auto", height: 58, display: "flex", alignItems: "center", gap: 20, padding: "0 16px", borderBottom: "1px solid var(--border)", background: "var(--surface)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, flex: "0 0 auto" }}>
          <img src="logos/RedDotAI-Horizontal-Dark.svg" alt="Red Dot AI" style={{ height: 24 }} />
          <div style={{ borderLeft: "1px solid var(--border)", paddingLeft: 14, lineHeight: 1.2 }}>
            <div style={{ fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 700, color: "var(--text)", whiteSpace: "nowrap" }}>Hybrid Cooling Digital Twin Sandbox</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-tertiary)" }}>混合冷却数字孪生沙盒 · hybrid_cooling</div>
          </div>
        </div>
        <div style={{ marginLeft: "auto" }}><PhaseNav phase={phase} setPhase={setPhase} /></div>
        <AButton variant="secondary" size="sm" iconLeft={<span>▦</span>} onClick={() => setDataOpen(true)}>Data sources</AButton>
      </header>

      {/* Phase note banner */}
      <div style={{ flex: "0 0 auto", display: "flex", alignItems: "center", gap: 14, padding: "9px 16px", borderBottom: "1px solid var(--border)", background: "var(--surface-sunken)" }}>
        <ABadge tone="primary" dot={false}>Phase {phase.id} · {phase.tag}</ABadge>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 700, color: "var(--text)", flex: "0 0 auto", whiteSpace: "nowrap" }}>{phase.name}</span>
        <span style={{ fontFamily: "var(--font-sans)", fontSize: 12, color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{phase.blurb}</span>
        <span style={{ marginLeft: "auto", flex: "0 0 auto", fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-tertiary)" }}>{phase.days}</span>
        {flags.resilience && (
          <AButton variant={forceFail ? "danger" : "ghost"} size="sm" onClick={() => setForceFail((f) => !f)}>{forceFail ? "Clear fault" : "Inject solver fault"}</AButton>
        )}
      </div>

      {/* Body: 3-panel */}
      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        <LeftPanel control={control} setControl={setControl} flags={flags} viz={viz} setViz={setViz} selected={selected} phase={phase} state={state} />

        {/* Center: viewport + HUD */}
        <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, position: "relative", overflow: "hidden" }}>
          <div style={{ flex: 1, position: "relative", minHeight: 0, background: "#020304" }}>
            {viz.geometry && (
              <DatacenterScene state={state} control={control} points={points} flags={sceneFlags}
                selected={selected} hovered={hovered} onSelect={setSelected} onHover={setHovered} />
            )}
            {/* viewport overlays */}
            {flags.air && (
              <div style={{ position: "absolute", top: 12, left: 12, display: "flex", gap: 8, alignItems: "center" }}>
                <ABadge tone="info" dot={false} size="sm">Air ROM</ABadge>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-tertiary)", background: "rgba(2,3,4,0.6)", padding: "3px 7px", borderRadius: 5, border: "1px solid var(--border)" }}>Synthetic CFD-like baseline</span>
              </div>
            )}
            {/* thermal legend */}
            {sceneFlags.air && (
              <div style={{ position: "absolute", top: 12, right: 12, background: "rgba(2,3,4,0.6)", border: "1px solid var(--border)", borderRadius: 6, padding: "6px 8px" }}>
                <div style={{ width: 120, height: 8, borderRadius: 4, background: "linear-gradient(90deg,#2c3c96,#1e8cd2,#2abeaf,#78c85a,#f0c33c,#ef783a,#d42128)" }} />
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 3 }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-tertiary)" }}>16°</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-tertiary)" }}>42°C</span>
                </div>
              </div>
            )}
            {!viz.geometry && (
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-sans)", fontSize: 13, color: "var(--text-tertiary)" }}>Geometry hidden</div>
            )}
            {/* selected rack tag */}
            {selected && (
              <div style={{ position: "absolute", bottom: 12, right: 12, background: "var(--surface)", border: "1px solid var(--primary)", borderRadius: 8, padding: "8px 12px", boxShadow: "var(--shadow-md)" }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, color: "var(--primary)" }}>{selected}</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", marginTop: 2 }}>
                  load {Math.round(control.loads[selected] * 100)}% · q_air {(state.rackOut[selected].qAir / 1000).toFixed(1)}kW
                  {flags.liquid && ` · plate ${state.rackOut[selected].tPlate.toFixed(0)}°C`}
                </div>
              </div>
            )}
            {flags.diagram && viz.liquid && diagramOpen && (
              <LiquidDiagram state={state} control={control} full={flags.diagramFull} onClose={() => setDiagramOpen(false)} />
            )}
          </div>
          <HUD running={running} onToggle={() => setRunning((r) => !r)}
            onStep={() => { setClock((c) => c + 30); setHistory((h) => [...h, { tMaxAir: state.metrics.tMaxAir, plateMax: state.metrics.plateMax }].slice(-60)); }}
            onReset={reset} speed={speed} setSpeed={setSpeed} clock={clock}
            solver={solver} flags={flags} latency={latency} wsLive={wsLive} />
        </main>

        <RightPanel state={state} history={history} flags={flags} />
      </div>

      {dataOpen && (
        <DataSourcesPanel phase={phase} hall="2 rows × 4 racks · 8U each · 1 CDU · 1 CRAC"
          onClose={() => setDataOpen(false)}
          onShowDiagram={() => { setDiagramOpen(true); setDataOpen(false); }} />
      )}
    </div>
  );
}

if (!window.__engineRoot) { window.__engineRoot = ReactDOM.createRoot(document.getElementById("root")); }
window.__engineRoot.render(<App />);

}

}
__engineBoot();
