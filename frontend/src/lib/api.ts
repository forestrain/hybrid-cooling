// REST client for the FastAPI backend. Paths are proxied by Vite in dev and
// served same-origin in production.
import type {
  Alarm,
  Control,
  Metrics,
  OptimizeResult,
  Scenario,
  ScenarioParams,
  SolveResult,
} from "./types";

async function jget<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} → ${r.status}`);
  return r.json();
}
async function jpost<T>(url: string, body: unknown): Promise<T> {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  if (!r.ok) throw new Error(`${url} → ${r.status}`);
  return r.json();
}

export const api = {
  health: () => jget<{ ok: boolean }>("/api/health"),
  config: () => jget<Record<string, unknown>>("/api/config"),
  geometry: () => jget<{ hall: unknown; boxes: unknown[] }>("/api/geometry/scene"),
  topology: () => jget<{ nodes: unknown[]; edges: unknown[] }>("/api/liquid/topology"),
  live: () => jget<{ metrics: Metrics; alarms: Alarm[] }>("/api/engine/live"),
  solve: (req: { control?: Control; params?: ScenarioParams }) =>
    jpost<SolveResult>("/api/solve", req),
  scenarios: () => jget<{ scenarios: Scenario[] }>("/api/scenarios"),
  compare: (a: string, b: string) =>
    jpost<{ a: Scenario; b: Scenario }>("/api/scenarios/compare", { a, b }),
  optimize: (req: {
    weights: Record<string, number>;
    objectives: Record<string, boolean>;
    variables: Record<string, boolean>;
    constraints: Record<string, boolean>;
    samples?: number;
  }) => jpost<OptimizeResult>("/api/optimize", req),
  simStart: (speed_x: number) => jpost("/api/sim/start", { speed_x }),
  simStop: () => jpost("/api/sim/stop", {}),
  simReset: () => jpost("/api/sim/reset", {}),
};
