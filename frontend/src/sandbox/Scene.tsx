/* ============================================================================
 * DatacenterScene — SVG isometric stand-in for the Three.js viewport.
 * Renders 2×4 racks as 3D boxes with thermography front faces, an air-temp
 * point cloud, an optional slice plane, and a hover/selected rack. Phase flags
 * gate which layers are visible (geometry / air field / liquid loop / slice).
 * ========================================================================== */
import React from "react";
import { RACKS, sampleAir, tempColor } from "../lib/engine";
import type { Control, Rack, SolveResult } from "../lib/types";

// iso projection: world (gx,gy,gz) → screen
const TW = 116, TH = 60, ZH = 150;     // tile width/height, rack height px
interface Pt { x: number; y: number; }
function iso(gx: number, gy: number, gz: number, ox: number, oy: number): Pt {
  return {
    x: ox + (gx - gy) * (TW / 2),
    y: oy + (gx + gy) * (TH / 2) - gz * ZH,
  };
}

interface SceneFlags {
  air: boolean;
  thermo: boolean;
  liquid: boolean;
  slice: boolean;
}

interface RackBoxProps {
  rack: Rack;
  state: SolveResult | null;
  ox: number;
  oy: number;
  selected: boolean;
  hovered: boolean;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
  showThermo: boolean;
}

function RackBox({ rack, state, ox, oy, selected, hovered, onSelect, onHover, showThermo }: RackBoxProps) {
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

  const poly = (pts: Pt[]) => pts.map((p) => `${p.x},${p.y}`).join(" ");
  const topColor = showThermo && out ? tempColor(out.tPlate) : "#1d2433";
  const leftBase = "#10141d", rightBase = "#161c28";

  // front (right-facing) face split into 8 server slots, thermography
  const slots: React.ReactNode[] = [];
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

interface DatacenterSceneProps {
  state: SolveResult | null;
  control: Control;
  points: { gx: number; gy: number; gz: number }[];
  flags: SceneFlags;
  selected: string | null;
  hovered: string | null;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
}

export function DatacenterScene({ state, control, points, flags, selected, hovered, onSelect, onHover }: DatacenterSceneProps) {
  const W = 880, H = 560;
  const ox = W / 2 - 40, oy = 150;
  const racks = RACKS;

  // draw order: back rows first (painter's algorithm by gx+gy)
  const ordered = [...racks].sort((a, b) => (a.gx + a.row * 1.35) - (b.gx + b.row * 1.35));

  // hall floor
  const f00 = iso(-0.3, -0.3, 0, ox, oy), f10 = iso(4.1, -0.3, 0, ox, oy);
  const f11 = iso(4.1, 2.5, 0, ox, oy), f01 = iso(-0.3, 2.5, 0, ox, oy);
  const fp = [f00, f10, f11, f01].map((p) => `${p.x},${p.y}`).join(" ");

  // air points projected + colored
  const projPts = flags.air && state ? points.map((p) => {
    const s = iso(p.gx, p.gy * 1.35, 0.15 + p.gz * 0.9, ox, oy);
    const t = sampleAir(state, control, p.gx, p.gy * 1.35, p.gz);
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
