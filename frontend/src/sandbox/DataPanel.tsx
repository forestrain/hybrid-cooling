/* ============================================================================
 * Data Sources panel — makes the "load-once" inputs explicit, answering where
 * the DC hall floor plan (geometry) and the CDU primary/secondary P&ID
 * (liquid_topology) are loaded from. Mirrors PLAN.md's REST contract:
 *   GET /api/geometry/scene      → {boxes, hall}      (floor plan, load once)
 *   GET /api/air/points/static   → {count, positions} (load once)
 *   GET /api/liquid/topology     → {nodes, edges}     (P&ID, load once)
 *   POST /api/config/upload      → replace hybrid_dc_demo.json
 * ========================================================================== */
import React from "react";
import { Badge as DSBadge, Button as DSButton } from "../components/ds";
import type { Phase } from "./types";

type SourceStatus = "loaded" | "pending" | "—";

interface SourceRowProps {
  icon: string;
  name: string;
  sub: string;
  endpoint: string;
  section: string;
  status: SourceStatus;
  onView?: () => void;
  viewable?: boolean;
}

function SourceRow({ icon, name, sub, endpoint, section, status, onView, viewable }: SourceRowProps) {
  const st: { tone: "success" | "warning" | "neutral"; t: string } = status === "loaded"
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

interface DataSourcesPanelProps {
  phase: Phase;
  onClose: () => void;
  onShowDiagram: () => void;
  hall: string;
}

export function DataSourcesPanel({ phase, onClose, onShowDiagram, hall }: DataSourcesPanelProps) {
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
