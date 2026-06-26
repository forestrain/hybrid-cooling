// Phase flag + phase config + viz types shared across the sandbox components.

export interface Flags {
  geometry: boolean;
  air: boolean;
  thermo: boolean;
  loads: boolean;
  liquid: boolean;
  valve: boolean;
  coverage: boolean;
  slice: boolean;
  metrics: boolean;
  liquidReadout: boolean;
  alarms: boolean;
  statusbar: boolean;
  ws: boolean;
  diagram: boolean;
  diagramFull: boolean;
  upload: boolean;
  resilience: boolean;
}

export interface Phase {
  id: string;
  tag: string;
  days: string;
  name: string;
  blurb: string;
  done: string;
  flags: Flags;
}

export interface Viz {
  geometry: boolean;
  air: boolean;
  slice: boolean;
  liquid: boolean;
  thermo: boolean;
}

export interface SolverView {
  hydraulic: "converged" | "fallback" | "failed" | "idle" | "ok" | "warning";
  thermal: "ok" | "idle" | "converged" | "fallback" | "failed" | "warning";
  air: "ok" | "idle" | "converged" | "fallback" | "failed" | "warning";
}
