/* ============================================================================
 * Left control panel + shared control widgets (sliders, toggles, section).
 * Drives the simulation control state. Phase flags gate which groups appear.
 * ========================================================================== */
import React from "react";
import { Badge, Switch } from "../components/ds";
import { RACKS } from "../lib/engine";
import type { Control, SolveResult } from "../lib/types";
import type { Flags, Phase, Viz } from "./types";

interface SectionProps {
  title: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}

function Section({ title, hint, children }: SectionProps) {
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

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
  accent?: string;
  fmt?: (v: number) => number | string;
}

function Slider({ label, value, min, max, step, unit, onChange, accent = "var(--primary)", fmt }: SliderProps) {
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

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}

function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0" }}>
      <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.8125rem", color: "var(--text)" }}>{label}</span>
      <Switch checked={checked} onChange={onChange} />
    </div>
  );
}

interface LeftPanelProps {
  control: Control;
  setControl: React.Dispatch<React.SetStateAction<Control>>;
  flags: Flags;
  viz: Viz;
  setViz: React.Dispatch<React.SetStateAction<Viz>>;
  selected: string | null;
  phase: Phase;
  state: SolveResult;
}

export function LeftPanel({ control, setControl, flags, viz, setViz, selected, phase, state }: LeftPanelProps) {
  const racks = RACKS;
  const setLoad = (id: string, v: number) => setControl((c) => ({ ...c, loads: { ...c.loads, [id]: v } }));
  const setCov = (id: string, v: number) => setControl((c) => ({ ...c, coverage: { ...c.coverage, [id]: v } }));
  const setValve = (id: string, v: number) => setControl((c) => ({ ...c, valves: { ...c.valves, [id]: v } }));
  const meanValve = () => {
    const vals = Object.values(control.valves || {});
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 1;
  };
  const setAllValves = (v: number) => {
    const valves: Record<string, number> = {}; racks.forEach((r) => (valves[r.id] = v));
    setControl((c) => ({ ...c, valves }));
  };
  const globalLoad = () => {
    const vals = Object.values(control.loads);
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };
  const setGlobalLoad = (v: number) => {
    const loads: Record<string, number> = {}; racks.forEach((r) => (loads[r.id] = v));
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
