// Shared style helpers — faithful ports of the small style/format helpers in the
// design prototype's DCLogic class (sevStyle, chipStyle, scrubFill, fmtClock,
// checkBox, wtFill).
import React from "react";
import type { Metrics, Severity } from "../lib/types";
import { buildControl, solve } from "../lib/engine";
import type { ScenarioParams } from "../lib/types";

export interface SevStyle {
  dot: string;
  badge: React.CSSProperties;
  label: string;
}

type SevKey = "optimal" | "review" | "alert" | "archived";

export function sevStyle(sev: Severity, archived?: boolean): SevStyle {
  const map: Record<SevKey, [string, string, string]> = {
    optimal: ["var(--success)", "var(--success-fg)", "var(--success-soft)"],
    review: ["var(--warning)", "var(--warning-fg)", "var(--warning-soft)"],
    alert: ["var(--error)", "var(--error-fg)", "var(--error-soft)"],
    archived: ["var(--info)", "var(--info-fg)", "var(--info-soft)"],
  };
  const k: SevKey = archived ? "archived" : sev;
  const [dot, fg, soft] = map[k];
  const label = { optimal: "Optimal", review: "Review", alert: "Alert", archived: "Archived" }[k];
  return {
    dot,
    badge: {
      display: "inline-flex", alignItems: "center", gap: 5, height: 21, padding: "0 9px",
      borderRadius: 999, background: soft, color: fg, fontFamily: "var(--font-sans)",
      fontSize: "10.5px", fontWeight: 700,
    },
    label,
  };
}

export function chipStyle(active: boolean): React.CSSProperties {
  return {
    height: 28, padding: "0 12px", borderRadius: 7,
    border: `1px solid ${active ? "var(--primary)" : "var(--border)"}`,
    background: active ? "var(--primary-soft-12)" : "var(--surface)",
    color: active ? "var(--primary)" : "var(--text-secondary)",
    fontFamily: "var(--font-sans)", fontSize: 12, fontWeight: active ? 700 : 600, cursor: "pointer",
  };
}

export function scrubFill(v: number, min: number, max: number): React.CSSProperties {
  const pct = ((v - min) / (max - min)) * 100;
  return {
    width: "100%", height: 6, borderRadius: 999,
    background: `linear-gradient(90deg, var(--primary) ${pct}%, var(--surface-sunken) ${pct}%)`,
  };
}

export function fmtClock(sec: number): string {
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec / 60), s = sec % 60;
  return `00:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function checkBox(on: boolean): { style: React.CSSProperties; mark: string } {
  return {
    style: {
      width: 20, height: 20, borderRadius: 6,
      border: `1.5px solid ${on ? "var(--primary)" : "var(--border-strong)"}`,
      background: on ? "var(--primary)" : "transparent", color: "var(--text-on-primary)",
      cursor: "pointer", fontSize: 12, fontWeight: 700, display: "flex",
      alignItems: "center", justifyContent: "center", padding: 0, flex: "0 0 20px",
    },
    mark: on ? "✓" : "",
  };
}

export function wtFill(v: number): React.CSSProperties {
  return {
    width: "100%", height: 4, borderRadius: 999,
    background: `linear-gradient(90deg, var(--primary) ${v * 100}%, var(--surface-sunken) ${v * 100}%)`,
  };
}

// scMetrics — local equivalent of the design's scMetrics(): derive metrics + sev
// for a set of scenario params using the client engine.
export interface ScMetrics {
  c: ReturnType<typeof buildControl>;
  m: Metrics;
  sev: Severity;
  err: boolean;
}

export function scMetrics(p: ScenarioParams): ScMetrics {
  const c = buildControl(p);
  const st = solve(c);
  const m = st.metrics;
  const err = st.alarms.some((a) => a.sev === "error");
  const sev: Severity = err ? "alert" : m.coolingMargin < 6 ? "review" : "optimal";
  return { c, m, sev, err };
}
