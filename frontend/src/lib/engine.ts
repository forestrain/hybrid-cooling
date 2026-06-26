// HybridCoolingEngine — TypeScript mirror of the Python backend engine.
// Used for instant client-side rendering (SVG heat strips, sandbox field) so the
// UI stays responsive; the backend is the authoritative source for live metrics,
// scenario sweeps and optimization. The two ports are kept numerically identical.

import type { Alarm, Control, Metrics, Rack, RackOut, ScenarioParams, SolveResult } from "./types";

export const CP = 4180;
export const RHO = 992.2;
export const RACK_NOMINAL_W = 40000;
export const PLATE_R_TH = 0.0006;
const COP_AIR = 3.5;
const COP_CDU = 6.0;
const BASE_FLOW_PER_RACK = 0.8;

export const LIMITS = {
  server_air_inlet_max_c: 32.0,
  cold_plate_max_c: 65.0,
  coolant_supply_max_c: 35.0,
  coolant_return_max_c: 45.0,
};

export const RACKS: Rack[] = (() => {
  const a: Rack[] = [];
  for (let row = 0; row < 2; row++)
    for (let gx = 0; gx < 4; gx++)
      a.push({ id: `${row === 0 ? "A" : "B"}-${String(gx + 1).padStart(2, "0")}`, row, gx, servers: 8 });
  return a;
})();

// thermal colormap: cold indigo -> hot Red Dot
const RAMP: [number, [number, number, number]][] = [
  [16, [44, 60, 150]],
  [21, [30, 140, 210]],
  [25, [42, 190, 175]],
  [29, [120, 200, 90]],
  [32, [240, 195, 60]],
  [36, [239, 120, 58]],
  [42, [212, 33, 40]],
];

export function tempColor(c: number): string {
  const rgb = (a: number[]) => `rgb(${a[0]},${a[1]},${a[2]})`;
  if (c <= RAMP[0][0]) return rgb(RAMP[0][1]);
  if (c >= RAMP[RAMP.length - 1][0]) return rgb(RAMP[RAMP.length - 1][1]);
  for (let i = 0; i < RAMP.length - 1; i++) {
    const [a, ca] = RAMP[i];
    const [b, cb] = RAMP[i + 1];
    if (c >= a && c <= b) {
      const t = (c - a) / (b - a);
      return rgb([
        Math.round(ca[0] + (cb[0] - ca[0]) * t),
        Math.round(ca[1] + (cb[1] - ca[1]) * t),
        Math.round(ca[2] + (cb[2] - ca[2]) * t),
      ]);
    }
  }
  return rgb(RAMP[RAMP.length - 1][1]);
}

export function defaultControl(): Control {
  const loads: Record<string, number> = {};
  const coverage: Record<string, number> = {};
  const valves: Record<string, number> = {};
  RACKS.forEach((r, i) => {
    const hot = r.row === 1 && r.gx === 2;
    loads[r.id] = hot ? 0.92 : 0.5 + (i % 3) * 0.06;
    coverage[r.id] = hot ? 0.55 : 0.8;
    valves[r.id] = 1.0;
  });
  return { loads, coverage, valves, pump: 0.8, cracSetpoint: 22.0, cduSupply: 18.0 };
}

export function buildControl(p: ScenarioParams): Control {
  const c = defaultControl();
  if (p.pump != null) c.pump = p.pump;
  if (p.crac != null) c.cracSetpoint = p.crac;
  if (p.cduSupply != null) c.cduSupply = p.cduSupply;
  const ls = p.loadScale ?? 1;
  RACKS.forEach((r) => {
    let base = c.loads[r.id];
    if (r.row === 1 && r.gx === 2) base = 0.8;
    c.loads[r.id] = Math.min(1, base * ls);
    if (p.cov != null) c.coverage[r.id] = p.cov;
  });
  if (p.valves) c.valves = { ...c.valves, ...p.valves };
  return c;
}

export function solve(control: Control): SolveResult {
  const rackOut: Record<string, RackOut> = {};
  let IT = 0, Qliq = 0, Qair = 0, mdotTotal = 0, retNumer = 0, valveSum = 0;
  RACKS.forEach((r) => {
    const P = (control.loads[r.id] ?? 0.5) * RACK_NOMINAL_W;
    const vOpen = control.valves ? control.valves[r.id] ?? 1 : 1;
    valveSum += vOpen;
    const mdot = Math.max(0.02, BASE_FLOW_PER_RACK * control.pump * vOpen);
    const tempHead = Math.max(0, LIMITS.cold_plate_max_c - control.cduSupply);
    const capacity = mdot * CP * tempHead * 0.45;
    const qTarget = P * (control.coverage[r.id] ?? 0.8);
    const qLiq = Math.min(qTarget, capacity);
    const qAir = P - qLiq;
    const tReturn = control.cduSupply + (mdot > 0 ? qLiq / (mdot * CP) : 0);
    const tPlate = tReturn + qLiq * PLATE_R_TH;
    rackOut[r.id] = {
      P, mdot, qLiq, qAir, tReturn, tPlate, valve: vOpen,
      coverageActual: P > 0 ? qLiq / P : 0, capacity, qTarget,
    };
    IT += P; Qliq += qLiq; Qair += qAir; mdotTotal += mdot; retNumer += tReturn * mdot;
  });

  const cduReturn = mdotTotal > 0 ? retNumer / mdotTotal : control.cduSupply;
  const cduDeltaT = cduReturn - control.cduSupply;
  const airInlet: Record<string, number> = {};
  let airMax = -Infinity, plateMax = -Infinity;
  RACKS.forEach((r) => {
    let rise = rackOut[r.id].qAir / 2100;
    RACKS.forEach((o) => {
      if (o.id === r.id) return;
      const d = Math.hypot(r.gx - o.gx, (r.row - o.row) * 1.6);
      rise += (rackOut[o.id].qAir / 2100) * Math.exp(-d * 0.9) * 0.28;
    });
    const t = control.cracSetpoint + rise;
    airInlet[r.id] = t;
    airMax = Math.max(airMax, t);
    plateMax = Math.max(plateMax, rackOut[r.id].tPlate);
  });

  const valveAvg = valveSum / RACKS.length;
  const pumpPower = 1500 * Math.pow(control.pump, 3) * Math.max(0.15, valveAvg);
  const cracFan = 3000 * (0.5 + 0.5 * Math.min(1, Qair / 120000));
  const rejection = Qair / COP_AIR + Qliq / COP_CDU;
  const PUE = (IT + pumpPower + cracFan + rejection) / Math.max(1, IT);
  const WUE = 0.8 + cduDeltaT * 0.012;
  const coolingMargin = Math.min(LIMITS.cold_plate_max_c - plateMax, LIMITS.server_air_inlet_max_c - airMax);
  const pumpEff = pumpPower > 0 ? Qliq / pumpPower : 0;

  const alarms: Alarm[] = [];
  RACKS.forEach((r) => {
    if (rackOut[r.id].tPlate > LIMITS.cold_plate_max_c)
      alarms.push({ sev: "error", code: "PLATE_OVERTEMP", rack: r.id, msg: `${r.id} cold plate ${rackOut[r.id].tPlate.toFixed(1)}°C > ${LIMITS.cold_plate_max_c}°C` });
    if (airInlet[r.id] > LIMITS.server_air_inlet_max_c)
      alarms.push({ sev: "error", code: "AIR_INLET_HIGH", rack: r.id, msg: `${r.id} air inlet ${airInlet[r.id].toFixed(1)}°C > ${LIMITS.server_air_inlet_max_c}°C` });
  });
  if (cduReturn > LIMITS.coolant_return_max_c)
    alarms.push({ sev: "warn", code: "CDU_RETURN_HIGH", msg: `CDU return ${cduReturn.toFixed(1)}°C approaching limit` });
  if (coolingMargin < 4 && alarms.length === 0)
    alarms.push({ sev: "warn", code: "MARGIN_LOW", msg: `Cooling margin ${coolingMargin.toFixed(1)} K — thinning` });

  const metrics: Metrics = {
    pue: PUE, wue: WUE, itPower: IT, pumpPower, cracFan,
    liquidFraction: Qliq / Math.max(1, IT), airResidualFraction: Qair / Math.max(1, IT),
    coolingMargin, pumpEff, cduDeltaT, cduSupply: control.cduSupply, cduReturn,
    qLiquid: Qliq, qAir: Qair, plateMax, airMax, tMinAir: control.cracSetpoint, tMaxAir: airMax,
  };
  return { rackOut, airInlet, airMax, plateMax, metrics, alarms };
}

// Air point cloud (static positions; colored each frame) — deterministic PRNG.
export function makePoints(n: number): { gx: number; gy: number; gz: number }[] {
  const pts: { gx: number; gy: number; gz: number }[] = [];
  let s = 7;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < n; i++) pts.push({ gx: rnd() * 3.2 - 0.1, gy: rnd() * 1.7 - 0.1, gz: rnd() * 1.0 });
  return pts;
}

export function sampleAir(state: SolveResult, control: Control, gx: number, gy: number, gz: number): number {
  let rise = 0;
  RACKS.forEach((r) => {
    const rgx = r.gx, rgy = r.row * 1.3 + 0.15;
    const d = Math.hypot(gx - rgx, gy - rgy);
    rise += (state.rackOut[r.id].qAir / 2100) * Math.exp(-d * 1.1) * (1.0 - gz * 0.35);
  });
  return control.cracSetpoint + rise;
}
