// App shell: header (logo + live PUE), left module nav, and the view router.
// Mirrors the shell in `Hybrid Cooling Extensions.dc.html`.
import React from "react";
import logo from "./assets/logo-dark.svg";
import { AppProvider, useApp, type View } from "./shell/AppContext";
import { icons, type IconKey } from "./lib/icons";
import { Overview } from "./extensions/Overview";
import { Ext1Scenarios } from "./extensions/Ext1Scenarios";
import { Ext2Timeline } from "./extensions/Ext2Timeline";
import { Ext3Rca } from "./extensions/Ext3Rca";
import { Ext4Confidence } from "./extensions/Ext4Confidence";
import { Ext5Config } from "./extensions/Ext5Config";
import { Ext6Telemetry } from "./extensions/Ext6Telemetry";
import { Ext7Optimize } from "./extensions/Ext7Optimize";
import { Ext8Export } from "./extensions/Ext8Export";
import { SandboxApp } from "./sandbox/SandboxApp";

interface NavItem {
  key: View;
  label: string;
  tag: string;
  icon: IconKey;
  divider?: boolean;
}

const NAV: NavItem[] = [
  { key: "home", label: "Overview", tag: "", icon: "home" },
  { key: "ext1", label: "Scenarios", tag: "EXT-1", icon: "ext1" },
  { key: "ext2", label: "Timeline", tag: "EXT-2", icon: "ext2" },
  { key: "ext3", label: "RCA", tag: "EXT-3", icon: "ext3" },
  { key: "ext4", label: "Confidence", tag: "EXT-4", icon: "ext4" },
  { key: "ext5", label: "Config", tag: "EXT-5", icon: "ext5" },
  { key: "ext6", label: "Telemetry", tag: "EXT-6", icon: "ext6" },
  { key: "ext7", label: "Optimize", tag: "EXT-7", icon: "ext7" },
  { key: "ext8", label: "Export", tag: "EXT-8", icon: "ext8" },
  { key: "engine", label: "3-panel sandbox", tag: "ENGINE", icon: "engine", divider: true },
];

function Sidebar() {
  const { view, setView } = useApp();
  return (
    <nav
      className="no-print"
      style={{
        width: 214, flex: "0 0 214px", background: "var(--surface)",
        borderRight: "1px solid var(--border)", padding: "14px 10px",
        overflowY: "auto", display: "flex", flexDirection: "column", gap: 2,
      }}
    >
      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--text-tertiary)", padding: "2px 8px 8px" }}>
        Modules
      </div>
      {NAV.map((it) => {
        const on = view === it.key;
        return (
          <button
            key={it.key}
            onClick={() => setView(it.key)}
            style={{
              display: "flex", alignItems: "center", gap: 10, width: "100%",
              padding: "0 10px", border: "none", cursor: "pointer",
              fontFamily: "var(--font-sans)", fontSize: "12.5px",
              fontWeight: on ? 700 : 500,
              background: on ? "var(--primary-soft-12)" : "transparent",
              color: on ? "var(--primary)" : "var(--text-secondary)",
              transition: "background .15s, color .15s",
              marginTop: it.divider ? 12 : 0,
              paddingTop: it.divider ? 12 : 0,
              height: it.divider ? 46 : 34,
              borderTop: it.divider ? "1px solid var(--divider)" : "none",
              borderRadius: it.divider ? "0 0 8px 8px" : 8,
            }}
          >
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 16, height: 16, flex: "0 0 16px" }}>
              {icons[it.icon]}
            </span>
            <span style={{ flex: 1, textAlign: "left", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{it.label}</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700, opacity: 0.65 }}>{it.tag}</span>
          </button>
        );
      })}
      <div style={{ marginTop: "auto", padding: "12px 8px 4px", borderTop: "1px solid var(--divider)" }}>
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase", color: "var(--text-tertiary)", marginBottom: 4 }}>Core engine</div>
        <div style={{ fontSize: 11, color: "var(--text-secondary)", lineHeight: 1.5 }}>
          HybridCoolingEngine · weak air↔liquid coupling. Every surface reads the same live solve.
        </div>
      </div>
    </nav>
  );
}

function Header() {
  const { live } = useApp();
  const pue = live ? live.metrics.pue.toFixed(2) : "—";
  return (
    <header
      className="no-print"
      style={{
        flex: "0 0 auto", height: 56, display: "flex", alignItems: "center",
        gap: 16, padding: "0 18px", borderBottom: "1px solid var(--border)",
        background: "var(--surface)",
      }}
    >
      <img src={logo} alt="Red Dot AI" style={{ height: 22 }} />
      <div style={{ borderLeft: "1px solid var(--border)", paddingLeft: 14, lineHeight: 1.25 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text)", whiteSpace: "nowrap" }}>
          Hybrid Cooling Digital Twin Sandbox
        </div>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-tertiary)" }}>
          混合冷却数字孪生沙盒 · extension surfaces
        </div>
      </div>
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "5px 11px", border: "1px solid var(--border)", borderRadius: 999, background: "var(--surface-sunken)" }}>
          <span style={{ width: 7, height: 7, borderRadius: 999, background: "var(--success)", animation: "hcBlink 1.4s ease-in-out infinite" }} />
          <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)" }}>Engine live</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, color: "var(--text)" }}>PUE {pue}</span>
        </div>
      </div>
    </header>
  );
}

function Router() {
  const { view } = useApp();
  switch (view) {
    case "home": return <Overview />;
    case "ext1": return <Ext1Scenarios />;
    case "ext2": return <Ext2Timeline />;
    case "ext3": return <Ext3Rca />;
    case "ext4": return <Ext4Confidence />;
    case "ext5": return <Ext5Config />;
    case "ext6": return <Ext6Telemetry />;
    case "ext7": return <Ext7Optimize />;
    case "ext8": return <Ext8Export />;
    case "engine": return <SandboxApp />;
    default: return <Overview />;
  }
}

function Shell() {
  return (
    <div data-theme="dark" style={{ display: "flex", flexDirection: "column", height: "100vh", background: "var(--bg)", color: "var(--text)", fontFamily: "var(--font-sans)", overflow: "hidden" }}>
      <Header />
      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        <Sidebar />
        <main style={{ flex: 1, minWidth: 0, overflow: "auto", background: "var(--bg)" }}>
          <Router />
        </main>
      </div>
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
