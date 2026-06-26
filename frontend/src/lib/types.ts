// Shared domain types for the hybrid-cooling twin (frontend mirror of the engine).

export interface Rack {
  id: string;
  row: number;
  gx: number;
  servers: number;
}

export interface Control {
  loads: Record<string, number>;
  coverage: Record<string, number>;
  valves: Record<string, number>;
  pump: number;
  cracSetpoint: number;
  cduSupply: number;
}

export interface ScenarioParams {
  pump?: number;
  crac?: number;
  cov?: number;
  cduSupply?: number;
  loadScale?: number;
  valves?: Record<string, number>;
}

export interface RackOut {
  P: number;
  mdot: number;
  qLiq: number;
  qAir: number;
  tReturn: number;
  tPlate: number;
  valve: number;
  coverageActual: number;
  capacity: number;
  qTarget: number;
}

export interface Metrics {
  pue: number;
  wue: number;
  itPower: number;
  pumpPower: number;
  cracFan: number;
  liquidFraction: number;
  airResidualFraction: number;
  coolingMargin: number;
  pumpEff: number;
  cduDeltaT: number;
  cduSupply: number;
  cduReturn: number;
  qLiquid: number;
  qAir: number;
  plateMax: number;
  airMax: number;
  tMinAir: number;
  tMaxAir: number;
}

export interface Alarm {
  sev: "error" | "warn";
  code: string;
  rack?: string;
  msg: string;
}

export interface SolveResult {
  rackOut: Record<string, RackOut>;
  airInlet: Record<string, number>;
  airMax: number;
  plateMax: number;
  metrics: Metrics;
  alarms: Alarm[];
}

export type Severity = "optimal" | "review" | "alert";

export interface ScenarioMetrics {
  metrics: Metrics;
  sev: Severity;
  err: boolean;
}

export interface Scenario {
  id: string;
  name: string;
  created: string;
  params: ScenarioParams;
  archived: boolean;
  metrics: Metrics;
  sev: Severity;
  err: boolean;
}

export interface OptimizeResult {
  cur: { pump: number; valveAll: number; crac: number; cov: number; loadScale: number };
  curM: Metrics;
  set: { pump: number; valveAll: number; crac: number; cov: number };
  optM: Metrics;
  samples: number;
}

export interface SolverStatus {
  hydraulic: "converged" | "fallback" | "failed" | "idle";
  thermal_ode: "ok" | "idle";
  air_rom: "ok" | "idle";
  alarms?: string[];
}

export interface SimFrame {
  type: "sim_frame";
  t_s: number;
  step: number;
  metrics: Metrics;
  rackOut: Record<string, RackOut>;
  airInlet: Record<string, number>;
  alarms: Alarm[];
  solver_status: SolverStatus;
}
