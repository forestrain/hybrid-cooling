// EXT-2 · Replay — event timeline with playback, scrubber, filters and a
// multi-row timeline strip. Faithful port of `viewExt2` + ext2Vals() +
// makeTimelineStrip(). The cursor (timelinePos) is shared with EXT-3 via context.
import React from "react";
import { useApp } from "../shell/AppContext";
import { chipStyle, fmtClock, scrubFill } from "./helpers";

type EventType = "start" | "control" | "metric" | "alarm" | "rca" | "resolved" | "fallback" | "recovered";

const META: Record<EventType, [string, string]> = {
  start: ["Start", "var(--success)"],
  control: ["Control", "var(--info)"],
  metric: ["Metric", "var(--warning)"],
  alarm: ["Alarm", "var(--error)"],
  rca: ["RCA", "var(--red-dot)"],
  resolved: ["Resolved", "var(--success)"],
  fallback: ["Fallback", "var(--red-dot)"],
  recovered: ["Recovered", "var(--success)"],
};

const RAW_EVENTS: { t: number; type: EventType; title: string }[] = [
  { t: 0, type: "start", title: "Scenario Baseline_v1 loaded · step 0" },
  { t: 180, type: "control", title: "Pump RPM changed 80% → 60% (user)" },
  { t: 360, type: "metric", title: "CDU ΔT crossed 10 K threshold · 10.2 K" },
  { t: 540, type: "control", title: "V2 valve opening 70% → 45% (user)" },
  { t: 720, type: "alarm", title: "R2 / CP-R2 · T_plate 63.4°C > limit 60°C" },
  { t: 750, type: "rca", title: "Auto-RCA triggered for the 00:12:00 alarm" },
  { t: 900, type: "control", title: "V2 valve restored 45% → 70% (user)" },
  { t: 990, type: "resolved", title: "R2 / CP-R2 T_plate back to 57.2°C < 60°C" },
  { t: 1080, type: "fallback", title: "Hydraulic solver fallback · step 36 (res 2.1e-3)" },
  { t: 1110, type: "recovered", title: "Hydraulic solver converged again · step 37" },
];

interface TlEvent { t: number; type: EventType; title: string; tLabel: string; typeLabel: string; dotColor: string; }

function tlEvents(): TlEvent[] {
  return RAW_EVENTS.map((e) => ({ ...e, tLabel: fmtClock(e.t), typeLabel: META[e.type][0], dotColor: META[e.type][1] }));
}

const TL_SERIES: Record<string, [number, number][]> = {
  tPlate: [[0, 55], [180, 54.5], [300, 55], [540, 56], [570, 58], [630, 61], [720, 63.4], [780, 62], [900, 60], [990, 57.2], [1080, 57], [1800, 56.5]],
  cduDt: [[0, 8], [180, 8.1], [300, 8.6], [360, 10.2], [540, 10], [720, 9.5], [900, 9], [1080, 8.8], [1800, 8.6]],
  pump: [[0, 80], [179, 80], [180, 60], [1800, 60]],
};

function tlSample(key: string, t: number): number {
  const s = TL_SERIES[key];
  if (t <= s[0][0]) return s[0][1];
  for (let i = 0; i < s.length - 1; i++) {
    const [a, va] = s[i], [b, vb] = s[i + 1];
    if (t >= a && t <= b) return va + (vb - va) * (t - a) / (b - a || 1);
  }
  return s[s.length - 1][1];
}

function TimelineStrip({ pos }: { pos: number }) {
  const W = 760, padL = 104, padR = 18, top = 8;
  interface Row { key: string; label: string; unit: string; min: number; max: number; color: string; limit?: number; limitColor?: string; }
  const rows: Row[] = [
    { key: "tPlate", label: "T_plate · R2", unit: "°C", min: 52, max: 66, color: "var(--viz-liquid)", limit: 60, limitColor: "var(--error)" },
    { key: "cduDt", label: "CDU ΔT", unit: "K", min: 7, max: 11, color: "var(--viz-cool)", limit: 10, limitColor: "var(--warning)" },
    { key: "pump", label: "Pump RPM", unit: "%", min: 40, max: 90, color: "var(--primary)" },
  ];
  const rowH = 46, gap = 14, evH = 34;
  const totalH = top + rows.length * (rowH + gap) + evH + 6;
  const x = (t: number) => padL + (t / 1800) * (W - padL - padR);
  const els: React.ReactNode[] = [];
  rows.forEach((r, i) => {
    const y0 = top + i * (rowH + gap), yTop = y0 + 4, yBot = y0 + rowH - 6;
    const yv = (v: number) => yBot - ((v - r.min) / (r.max - r.min)) * (yBot - yTop);
    els.push(<text key={r.key + "l"} x={8} y={y0 + rowH / 2 - 3} fontFamily="var(--font-sans)" fontSize={10} fontWeight={700} fill="var(--text-secondary)">{r.label}</text>);
    els.push(<text key={r.key + "u"} x={8} y={y0 + rowH / 2 + 10} fontFamily="var(--font-mono)" fontSize={9} fill="var(--text-tertiary)">{r.unit}</text>);
    els.push(<rect key={r.key + "bx"} x={padL} y={yTop} width={W - padL - padR} height={yBot - yTop} rx={6} fill="var(--surface-sunken)" stroke="var(--divider)" strokeWidth={1} />);
    if (r.limit != null) {
      const ly = yv(r.limit);
      els.push(<line key={r.key + "lim"} x1={padL} x2={W - padR} y1={ly} y2={ly} stroke={r.limitColor} strokeWidth={1} strokeDasharray="3 3" opacity={0.7} />);
    }
    const pts: string[] = [];
    for (let t = 0; t <= 1800; t += 30) pts.push(`${x(t).toFixed(1)},${yv(tlSample(r.key, t)).toFixed(1)}`);
    els.push(<polyline key={r.key + "pl"} points={pts.join(" ")} fill="none" stroke={r.color} strokeWidth={1.8} strokeLinejoin="round" />);
    const cv = tlSample(r.key, pos);
    els.push(<circle key={r.key + "dot"} cx={x(pos)} cy={yv(cv)} r={3.2} fill={r.color} stroke="var(--surface)" strokeWidth={1.5} />);
    els.push(<text key={r.key + "cv"} x={x(pos) + 6} y={yv(cv) - 5} fontFamily="var(--font-mono)" fontSize={10} fontWeight={700} fill={r.color}>{cv.toFixed(1)}</text>);
  });
  const evY = top + rows.length * (rowH + gap);
  els.push(<text key="evl" x={8} y={evY + 13} fontFamily="var(--font-sans)" fontSize={10} fontWeight={700} fill="var(--text-secondary)">Events</text>);
  els.push(<line key="evbase" x1={padL} x2={W - padR} y1={evY + 10} y2={evY + 10} stroke="var(--divider)" strokeWidth={1} />);
  tlEvents().forEach((e, i) => {
    els.push(<circle key={"ev" + i} cx={x(e.t)} cy={evY + 10} r={4} fill={e.dotColor} stroke="var(--surface)" strokeWidth={1.5} />);
  });
  for (let m = 0; m <= 30; m += 5) {
    const t = m * 60;
    els.push(<text key={"xt" + m} x={x(t)} y={totalH - 2} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={8.5} fill="var(--text-tertiary)">{(m < 10 ? "0" : "") + m + ":00"}</text>);
  }
  els.push(<line key="now" x1={x(pos)} x2={x(pos)} y1={top - 2} y2={evY + 18} stroke="var(--text)" strokeWidth={1} strokeDasharray="2 2" opacity={0.55} />);
  return <svg width="100%" viewBox={`0 0 ${W} ${totalH}`} style={{ display: "block" }}>{els}</svg>;
}

export function Ext2Timeline() {
  const { timelinePos: pos, setTimelinePos, setView } = useApp();
  const [playing, setPlaying] = React.useState(false);
  const [speed, setSpeed] = React.useState(5);
  const [filter, setFilter] = React.useState<"all" | "alarms" | "controls">("all");
  const intRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const stopInt = React.useCallback(() => {
    if (intRef.current) { clearInterval(intRef.current); intRef.current = null; }
  }, []);

  React.useEffect(() => () => stopInt(), [stopInt]);

  // setTimelinePos in context accepts a plain number, so we read the latest pos
  // and speed via refs to avoid stale-closure issues inside the interval.
  const posRef = React.useRef(pos);
  posRef.current = pos;
  const speedRef = React.useRef(speed);
  speedRef.current = speed;
  const togglePlay = () => {
    if (playing) { stopInt(); setPlaying(false); return; }
    setPlaying(true);
    intRef.current = setInterval(() => {
      const np = posRef.current + 18 * speedRef.current;
      if (np >= 1800) { stopInt(); setPlaying(false); setTimelinePos(1800); return; }
      setTimelinePos(np);
    }, 220);
  };

  const all = tlEvents();
  const events = all.filter((e) =>
    filter === "all" ? true : filter === "alarms" ? ["alarm", "fallback", "rca"].includes(e.type) : e.type === "control",
  );
  const fired = all.filter((e) => e.t <= pos);
  const last = fired[fired.length - 1];
  const tp = tlSample("tPlate", pos), cdt = tlSample("cduDt", pos), pmp = tlSample("pump", pos);
  const cursor = [
    { label: "T_plate · R2", value: tp.toFixed(1), unit: "°C", color: tp > 60 ? "var(--error-fg)" : "var(--text)" },
    { label: "CDU ΔT", value: cdt.toFixed(1), unit: "K", color: cdt > 10 ? "var(--warning-fg)" : "var(--text)" },
    { label: "Pump RPM", value: String(Math.round(pmp)), unit: "%", color: "var(--text)" },
  ];
  const clock = fmtClock(pos);

  const ctrlBtn: React.CSSProperties = { height: 32, border: "1px solid var(--border)", borderRadius: 8, background: "var(--surface)", color: "var(--text-secondary)", cursor: "pointer" };

  return (
    <section style={{ padding: "24px 28px 48px" }}>
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>EXT-2 · Replay</div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700, letterSpacing: "-.02em", color: "var(--text)", margin: "8px 0 0" }}>Event timeline</h1>
      </div>

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "16px 18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <button onClick={() => setTimelinePos(0)} style={{ ...ctrlBtn, width: 36, fontSize: 12 }}>⏮</button>
          <button onClick={() => setTimelinePos(Math.max(0, pos - 30))} style={{ ...ctrlBtn, padding: "0 11px", fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 600 }}>−30s</button>
          <button onClick={togglePlay} style={{ height: 32, padding: "0 16px", border: "none", borderRadius: 8, background: "var(--primary)", color: "var(--text-on-primary)", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: "12.5px", fontWeight: 700 }}>{playing ? "⏸  Pause" : "▶  Play"}</button>
          <button onClick={() => setTimelinePos(Math.min(1800, pos + 30))} style={{ ...ctrlBtn, padding: "0 11px", fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 600 }}>+30s</button>
          <button onClick={() => setTimelinePos(1800)} style={{ ...ctrlBtn, width: 36, fontSize: 12 }}>⏭</button>
          <div style={{ width: 1, height: 24, background: "var(--divider)", margin: "0 4px" }} />
          <span style={{ fontSize: 11, color: "var(--text-tertiary)", marginRight: 2 }}>Speed</span>
          {[1, 5, 10].map((sp) => (
            <button key={sp} onClick={() => setSpeed(sp)} style={chipStyle(speed === sp)}>{sp + "×"}</button>
          ))}
          <span style={{ marginLeft: "auto", fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 700, color: "var(--text)" }}>{clock}</span>
        </div>
        <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "9.5px", color: "var(--text-tertiary)" }}>00:00:00</span>
          <input type="range" min={0} max={1800} step={1} value={pos} onChange={(e) => setTimelinePos(Number(e.target.value))} style={scrubFill(pos, 0, 1800)} />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "9.5px", color: "var(--text-tertiary)" }}>00:30:00</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.55fr 1fr", gap: 16, margin: "16px 0" }}>
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "16px 18px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>Event log</span>
            <div style={{ display: "flex", gap: 6 }}>
              {([["all", "All"], ["alarms", "Alarms"], ["controls", "Controls"]] as const).map(([k, label]) => (
                <button key={k} onClick={() => setFilter(k)} style={chipStyle(filter === k)}>{label}</button>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {events.map((e, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 11, padding: "9px 0", borderBottom: "1px solid var(--divider)" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-tertiary)", width: 62, flex: "0 0 62px" }}>{e.tLabel}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, width: 88, flex: "0 0 88px" }}>
                  <span style={{ width: 7, height: 7, borderRadius: 999, background: e.dotColor }} />
                  <span style={{ fontSize: "10.5px", fontWeight: 700, color: e.dotColor }}>{e.typeLabel}</span>
                </span>
                <span style={{ flex: 1, fontSize: 12, color: "var(--text-secondary)", minWidth: 0 }}>{e.title}</span>
                <button onClick={() => setTimelinePos(e.t)} style={{ flex: "0 0 auto", height: 24, padding: "0 9px", border: "1px solid var(--border)", borderRadius: 6, background: "var(--surface)", color: "var(--text-secondary)", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: "10.5px", fontWeight: 600 }}>Jump</button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "16px 18px", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>State at cursor</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 700, color: "var(--primary)" }}>{clock}</span>
          </div>
          {cursor.map((c) => (
            <div key={c.label} style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--divider)" }}>
              <span style={{ fontSize: "12.5px", color: "var(--text-secondary)" }}>{c.label}</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 15, fontWeight: 700, color: c.color }}>
                {c.value}<span style={{ fontSize: 10, color: "var(--text-tertiary)", fontWeight: 500, marginLeft: 2 }}>{c.unit}</span>
              </span>
            </div>
          ))}
          <div style={{ marginTop: 14, padding: "11px 13px", borderRadius: 10, background: "var(--surface-sunken)", border: "1px solid var(--border)" }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 5 }}>Last event · {fired.length + " / " + all.length} fired</div>
            <div style={{ fontSize: 12, color: "var(--text)", lineHeight: 1.5 }}>{last ? last.typeLabel + " · " + last.title : "—"}</div>
          </div>
          <button onClick={() => setView("ext3")} style={{ marginTop: 14, height: 34, border: "1px solid var(--border)", borderRadius: 8, background: "var(--surface)", color: "var(--text)", cursor: "pointer", fontFamily: "var(--font-sans)", fontSize: 12, fontWeight: 600 }}>Open root-cause analysis →</button>
        </div>
      </div>

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "16px 18px 12px" }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 8 }}>Timeline strip · drag scrubber to replay</div>
        <TimelineStrip pos={pos} />
      </div>
    </section>
  );
}
