// Cross-surface app state: current view, navigation helpers, shared scenario
// selection / saved scenarios, timeline cursor, and live engine metrics (from
// the backend, with a client-side engine fallback so the UI still works offline).
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { defaultControl, solve } from "../lib/engine";
import type { Alarm, Metrics, Scenario } from "../lib/types";

export type View =
  | "home" | "ext1" | "ext2" | "ext3" | "ext4"
  | "ext5" | "ext6" | "ext7" | "ext8" | "engine";

interface NavigateOpts {
  tPos?: number;
  selected?: string[];
}

interface AppState {
  view: View;
  setView: (v: View) => void;
  navigate: (v: View, opts?: NavigateOpts) => void;

  // EXT-1 / EXT-7 shared scenario state
  selectedScenarios: string[];
  setSelectedScenarios: (ids: string[]) => void;
  savedScenarios: Scenario[];
  addSavedScenario: (s: Scenario) => void;

  // EXT-2 / EXT-3 timeline cursor
  timelinePos: number;
  setTimelinePos: (t: number) => void;

  // live engine metrics
  live: { metrics: Metrics; alarms: Alarm[] } | null;
}

const Ctx = createContext<AppState | null>(null);

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used within AppProvider");
  return v;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<View>("home");
  const [selectedScenarios, setSelectedScenarios] = useState<string[]>(["s1", "s4"]);
  const [savedScenarios, setSavedScenarios] = useState<Scenario[]>([]);
  const [timelinePos, setTimelinePos] = useState<number>(1110);
  const [live, setLive] = useState<{ metrics: Metrics; alarms: Alarm[] } | null>(null);

  // Live engine state: prefer the backend; fall back to the client engine.
  useEffect(() => {
    let alive = true;
    const pull = async () => {
      try {
        const r = await api.live();
        if (alive) setLive(r);
      } catch {
        const st = solve(defaultControl());
        if (alive) setLive({ metrics: st.metrics, alarms: st.alarms });
      }
    };
    pull();
    const id = setInterval(pull, 5000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const navigate = (v: View, opts?: NavigateOpts) => {
    if (opts?.tPos != null) setTimelinePos(opts.tPos);
    if (opts?.selected) setSelectedScenarios(opts.selected);
    setView(v);
  };

  const addSavedScenario = (s: Scenario) => setSavedScenarios((prev) => [...prev, s]);

  const value = useMemo<AppState>(
    () => ({
      view, setView, navigate,
      selectedScenarios, setSelectedScenarios,
      savedScenarios, addSavedScenario,
      timelinePos, setTimelinePos,
      live,
    }),
    [view, selectedScenarios, savedScenarios, timelinePos, live],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
