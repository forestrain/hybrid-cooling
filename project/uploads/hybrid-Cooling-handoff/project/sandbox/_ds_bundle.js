/* @ds-bundle: {"format":3,"namespace":"RedDotAIDesignSystem_436b3f","components":[{"name":"Button","sourcePath":"components/buttons/Button.jsx"},{"name":"Card","sourcePath":"components/data/Card.jsx"},{"name":"StatTile","sourcePath":"components/data/StatTile.jsx"},{"name":"Badge","sourcePath":"components/feedback/Badge.jsx"},{"name":"Input","sourcePath":"components/forms/Input.jsx"},{"name":"Switch","sourcePath":"components/forms/Switch.jsx"},{"name":"Tabs","sourcePath":"components/navigation/Tabs.jsx"}],"sourceHashes":{"components/buttons/Button.jsx":"0729e9d7406b","components/data/Card.jsx":"4c6948c7bfa6","components/data/StatTile.jsx":"ff656cc9fd59","components/feedback/Badge.jsx":"fce9f718625e","components/forms/Input.jsx":"fa48fbec70ed","components/forms/Switch.jsx":"98a6929a6d33","components/navigation/Tabs.jsx":"fbe3b803e055","ui_kits/digital-twin-sandbox/app.jsx":"d51cee62e1bd","ui_kits/digital-twin-sandbox/controls.jsx":"3cff61805ef2","ui_kits/digital-twin-sandbox/dashboard.jsx":"832ff36c9a5d","ui_kits/digital-twin-sandbox/datapanel.jsx":"4a811fbc1fa2","ui_kits/digital-twin-sandbox/hud.jsx":"4e71b1d29577","ui_kits/digital-twin-sandbox/scene.jsx":"4b72595e93de","ui_kits/digital-twin-sandbox/sim.js":"5e4caf8f4fff","ui_kits/hybrid-cooling/app.jsx":"fc66a9c752be","ui_kits/hybrid-cooling/kit-components.jsx":"87d38864af34","ui_kits/hybrid-cooling/kit-data.js":"dc9fa0c35c6b"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.RedDotAIDesignSystem_436b3f = window.RedDotAIDesignSystem_436b3f || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/buttons/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Red Dot AI — Button
 * Primary uses brand indigo (pale indigo on dark). `danger` uses the Red Dot.
 * Hover/press follow the brand's 200ms standard ease.
 */
function Button({
  children,
  variant = "primary",
  size = "md",
  disabled = false,
  fullWidth = false,
  iconLeft = null,
  iconRight = null,
  type = "button",
  onClick,
  style,
  ...rest
}) {
  const [hover, setHover] = React.useState(false);
  const [active, setActive] = React.useState(false);
  const sizes = {
    sm: {
      height: 30,
      padding: "0 12px",
      font: "0.8125rem",
      radius: "var(--radius-md)",
      gap: 6
    },
    md: {
      height: 38,
      padding: "0 16px",
      font: "0.8125rem",
      radius: "var(--radius-lg)",
      gap: 8
    },
    lg: {
      height: 46,
      padding: "0 22px",
      font: "0.9375rem",
      radius: "var(--radius-lg)",
      gap: 8
    }
  };
  const s = sizes[size] || sizes.md;
  const palette = {
    primary: {
      bg: "var(--primary)",
      bgHover: "var(--primary-hover)",
      bgActive: "var(--primary-press)",
      fg: "var(--text-on-primary)",
      border: "transparent",
      weight: 700
    },
    secondary: {
      bg: "var(--surface)",
      bgHover: "var(--surface-sunken)",
      bgActive: "var(--surface-sunken)",
      fg: "var(--text)",
      border: "var(--border)",
      weight: 600
    },
    ghost: {
      bg: "transparent",
      bgHover: "var(--primary-soft)",
      bgActive: "var(--primary-soft-12)",
      fg: "var(--primary)",
      border: "transparent",
      weight: 600
    },
    danger: {
      bg: "var(--red-dot)",
      bgHover: "var(--red-dot-hover)",
      bgActive: "var(--red-dot-press)",
      fg: "#ffffff",
      border: "transparent",
      weight: 700
    }
  };
  const p = palette[variant] || palette.primary;
  const bg = disabled ? p.bg : active ? p.bgActive : hover ? p.bgHover : p.bg;
  return /*#__PURE__*/React.createElement("button", _extends({
    type: type,
    disabled: disabled,
    onClick: onClick,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => {
      setHover(false);
      setActive(false);
    },
    onMouseDown: () => setActive(true),
    onMouseUp: () => setActive(false),
    style: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: s.gap,
      width: fullWidth ? "100%" : "auto",
      height: s.height,
      padding: s.padding,
      fontFamily: "var(--font-sans)",
      fontSize: s.font,
      fontWeight: p.weight,
      lineHeight: 1,
      color: p.fg,
      background: bg,
      border: `1px solid ${p.border}`,
      borderRadius: s.radius,
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.45 : 1,
      transform: active && !disabled ? "translateY(0.5px)" : "none",
      transition: "background var(--duration-base) var(--ease-standard), transform var(--duration-fast) var(--ease-standard)",
      whiteSpace: "nowrap",
      ...style
    }
  }, rest), iconLeft, children, iconRight);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/buttons/Button.jsx", error: String((e && e.message) || e) }); }

// components/data/Card.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Red Dot AI — Card
 * Canonical surface container. Optional eyebrow + title header. `raised` adds
 * the brand panel shadow; default is a flat hairline-bordered surface.
 */
function Card({
  children,
  eyebrow,
  title,
  action,
  raised = false,
  padding = 20,
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("section", _extends({
    style: {
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-xl)",
      boxShadow: raised ? "var(--shadow-panel)" : "none",
      padding,
      display: "flex",
      flexDirection: "column",
      gap: 14,
      ...style
    }
  }, rest), (eyebrow || title || action) && /*#__PURE__*/React.createElement("header", {
    style: {
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0
    }
  }, eyebrow && /*#__PURE__*/React.createElement("p", {
    style: {
      margin: "0 0 6px",
      fontFamily: "var(--font-sans)",
      fontSize: "var(--text-label-size)",
      fontWeight: 700,
      letterSpacing: "var(--text-label-tracking)",
      textTransform: "uppercase",
      color: "var(--primary)"
    }
  }, eyebrow), title && /*#__PURE__*/React.createElement("h3", {
    style: {
      margin: 0,
      fontFamily: "var(--font-sans)",
      fontSize: "var(--text-h3-size)",
      fontWeight: 700,
      letterSpacing: "var(--text-h3-tracking)",
      lineHeight: "var(--text-h3-line)",
      color: "var(--text)"
    }
  }, title)), action), children);
}
Object.assign(__ds_scope, { Card });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/Card.jsx", error: String((e && e.message) || e) }); }

// components/data/StatTile.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Red Dot AI — StatTile
 * The KPI readout: uppercase label, big value, optional delta. Values render
 * in JetBrains Mono with tabular figures so columns align — the product
 * dashboard signature.
 */
function StatTile({
  label,
  value,
  unit,
  delta,
  deltaTone = "auto",
  mono = true,
  style,
  ...rest
}) {
  // auto: positive delta → success, negative → error
  let tone = deltaTone;
  if (tone === "auto" && typeof delta === "string") {
    const down = delta.trim().startsWith("↓") || delta.trim().startsWith("-");
    tone = down ? "success" : "error";
  }
  const deltaColor = tone === "success" ? "var(--success-fg)" : tone === "error" ? "var(--error-fg)" : tone === "warning" ? "var(--warning-fg)" : "var(--text-secondary)";
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 6,
      minWidth: 0,
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "var(--text-caption-size)",
      fontWeight: 700,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "var(--text-tertiary)"
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "baseline",
      gap: 8,
      flexWrap: "wrap"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: mono ? "var(--font-mono)" : "var(--font-sans)",
      fontVariantNumeric: "tabular-nums",
      fontSize: "var(--text-metric-size)",
      fontWeight: 700,
      lineHeight: 1,
      color: "var(--text)"
    }
  }, value), unit && /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.75rem",
      fontWeight: 600,
      color: "var(--text-secondary)"
    }
  }, unit), delta && /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.8125rem",
      fontWeight: 700,
      color: deltaColor
    }
  }, delta)));
}
Object.assign(__ds_scope, { StatTile });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/StatTile.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Badge.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Red Dot AI — Badge / Status pill
 * The "Optimal · Review · Alert" pattern: a soft-tinted pill with a leading
 * dot. Semantic hues are shared across light and dark modes.
 */
function Badge({
  children,
  tone = "neutral",
  dot = true,
  solid = false,
  size = "md",
  style,
  ...rest
}) {
  const tones = {
    neutral: {
      fg: "var(--text-secondary)",
      soft: "var(--surface-sunken)",
      solidBg: "var(--text-secondary)"
    },
    primary: {
      fg: "var(--primary)",
      soft: "var(--primary-soft-12)",
      solidBg: "var(--primary)"
    },
    success: {
      fg: "var(--success-fg)",
      soft: "var(--success-soft)",
      solidBg: "var(--success)"
    },
    warning: {
      fg: "var(--warning-fg)",
      soft: "var(--warning-soft)",
      solidBg: "var(--warning)"
    },
    error: {
      fg: "var(--error-fg)",
      soft: "var(--error-soft)",
      solidBg: "var(--error)"
    },
    info: {
      fg: "var(--info-fg)",
      soft: "var(--info-soft)",
      solidBg: "var(--info)"
    },
    brand: {
      fg: "var(--red-dot)",
      soft: "var(--red-dot-soft)",
      solidBg: "var(--red-dot)"
    }
  };
  const t = tones[tone] || tones.neutral;
  const sm = size === "sm";
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: sm ? 5 : 6,
      padding: sm ? "2px 8px" : "4px 10px",
      borderRadius: "var(--radius-full)",
      fontFamily: "var(--font-sans)",
      fontSize: sm ? "0.625rem" : "0.6875rem",
      fontWeight: 700,
      lineHeight: 1.4,
      letterSpacing: "0.01em",
      color: solid ? "#ffffff" : t.fg,
      background: solid ? t.solidBg : t.soft,
      whiteSpace: "nowrap",
      ...style
    }
  }, rest), dot && /*#__PURE__*/React.createElement("span", {
    style: {
      width: sm ? 5 : 6,
      height: sm ? 5 : 6,
      borderRadius: "var(--radius-full)",
      background: solid ? "rgba(255,255,255,0.9)" : t.solidBg,
      flex: "0 0 auto"
    }
  }), children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Badge.jsx", error: String((e && e.message) || e) }); }

// components/forms/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Red Dot AI — Input
 * Text field with optional label, helper/error text and leading/trailing
 * adornments. Focus draws the brand indigo ring.
 */
function Input({
  label,
  helper,
  error,
  leading = null,
  trailing = null,
  size = "md",
  disabled = false,
  id,
  style,
  ...rest
}) {
  const [focus, setFocus] = React.useState(false);
  const heights = {
    sm: 32,
    md: 38,
    lg: 44
  };
  const h = heights[size] || heights.md;
  const inputId = id || React.useId();
  const borderColor = error ? "var(--error)" : focus ? "var(--primary)" : "var(--border)";
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 6,
      ...style
    }
  }, label && /*#__PURE__*/React.createElement("label", {
    htmlFor: inputId,
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.8125rem",
      fontWeight: 600,
      color: "var(--text)"
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      height: h,
      padding: "0 12px",
      background: disabled ? "var(--surface-sunken)" : "var(--surface)",
      border: `1px solid ${borderColor}`,
      borderRadius: "var(--radius-md)",
      boxShadow: focus && !error ? "var(--focus-ring)" : "none",
      transition: "border-color var(--duration-base) var(--ease-standard), box-shadow var(--duration-base) var(--ease-standard)",
      opacity: disabled ? 0.6 : 1
    }
  }, leading && /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text-tertiary)",
      display: "inline-flex"
    }
  }, leading), /*#__PURE__*/React.createElement("input", _extends({
    id: inputId,
    disabled: disabled,
    onFocus: () => setFocus(true),
    onBlur: () => setFocus(false),
    style: {
      flex: 1,
      minWidth: 0,
      border: "none",
      outline: "none",
      background: "transparent",
      fontFamily: "var(--font-sans)",
      fontSize: "0.875rem",
      color: "var(--text)",
      height: "100%"
    }
  }, rest)), trailing && /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text-tertiary)",
      display: "inline-flex"
    }
  }, trailing)), (helper || error) && /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.75rem",
      color: error ? "var(--error-fg)" : "var(--text-secondary)"
    }
  }, error || helper));
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Input.jsx", error: String((e && e.message) || e) }); }

// components/forms/Switch.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Red Dot AI — Switch
 * On state fills with brand indigo. Controlled via `checked`/`onChange` or
 * uncontrolled with `defaultChecked`.
 */
function Switch({
  checked,
  defaultChecked = false,
  onChange,
  disabled = false,
  label,
  id,
  style,
  ...rest
}) {
  const isControlled = checked !== undefined;
  const [internal, setInternal] = React.useState(defaultChecked);
  const on = isControlled ? checked : internal;
  const switchId = id || React.useId();
  const toggle = () => {
    if (disabled) return;
    if (!isControlled) setInternal(!on);
    onChange && onChange(!on);
  };
  const track = /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    role: "switch",
    "aria-checked": on,
    id: switchId,
    disabled: disabled,
    onClick: toggle,
    style: {
      position: "relative",
      width: 38,
      height: 22,
      flex: "0 0 auto",
      borderRadius: "var(--radius-full)",
      border: "none",
      padding: 0,
      cursor: disabled ? "not-allowed" : "pointer",
      background: on ? "var(--primary)" : "var(--border-strong)",
      opacity: disabled ? 0.5 : 1,
      transition: "background var(--duration-base) var(--ease-standard)",
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("span", {
    style: {
      position: "absolute",
      top: 3,
      left: on ? 19 : 3,
      width: 16,
      height: 16,
      borderRadius: "var(--radius-full)",
      background: "#ffffff",
      boxShadow: "0 1px 2px rgba(2,3,4,0.35)",
      transition: "left var(--duration-base) var(--ease-out)"
    }
  }));
  if (!label) return track;
  return /*#__PURE__*/React.createElement("label", {
    htmlFor: switchId,
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      cursor: disabled ? "not-allowed" : "pointer",
      fontFamily: "var(--font-sans)",
      fontSize: "0.875rem",
      color: "var(--text)"
    }
  }, track, label);
}
Object.assign(__ds_scope, { Switch });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Switch.jsx", error: String((e && e.message) || e) }); }

// components/navigation/Tabs.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Red Dot AI — Tabs
 * The product's segmented nav: active tab sits on a raised surface with a
 * hairline border; inactive tabs are muted text. Optional per-tab status dot.
 */
function Tabs({
  tabs = [],
  value,
  defaultValue,
  onChange,
  style,
  ...rest
}) {
  const isControlled = value !== undefined;
  const first = defaultValue ?? (tabs[0] && tabs[0].id);
  const [internal, setInternal] = React.useState(first);
  const active = isControlled ? value : internal;
  const select = id => {
    if (!isControlled) setInternal(id);
    onChange && onChange(id);
  };
  return /*#__PURE__*/React.createElement("div", _extends({
    role: "tablist",
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 4,
      padding: 4,
      background: "var(--surface-sunken)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-lg)",
      ...style
    }
  }, rest), tabs.map(t => {
    const on = t.id === active;
    return /*#__PURE__*/React.createElement("button", {
      key: t.id,
      role: "tab",
      "aria-selected": on,
      onClick: () => select(t.id),
      style: {
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
        height: 30,
        padding: "0 14px",
        border: `1px solid ${on ? "var(--border)" : "transparent"}`,
        borderRadius: "var(--radius-md)",
        background: on ? "var(--surface)" : "transparent",
        boxShadow: on ? "var(--shadow-sm)" : "none",
        fontFamily: "var(--font-sans)",
        fontSize: "0.8125rem",
        fontWeight: on ? 700 : 500,
        color: on ? "var(--text)" : "var(--text-secondary)",
        cursor: "pointer",
        transition: "color var(--duration-base) var(--ease-standard), background var(--duration-base) var(--ease-standard)",
        whiteSpace: "nowrap"
      }
    }, t.label, t.dot && /*#__PURE__*/React.createElement("span", {
      style: {
        width: 6,
        height: 6,
        borderRadius: "var(--radius-full)",
        background: t.dotTone ? `var(--${t.dotTone})` : "var(--error)"
      }
    }));
  }));
}
Object.assign(__ds_scope, { Tabs });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/navigation/Tabs.jsx", error: String((e && e.message) || e) }); }

// ui_kits/digital-twin-sandbox/app.jsx
try { (() => {
/* ============================================================================
 * Hybrid Cooling Digital Twin Sandbox — root app.
 * Phase navigator morphs the product shell through Phases 1→6 of PLAN.md.
 * The simulation (window.HybridSim) makes controls drive the thermal field for
 * real, demonstrating the causal chain pump→mdot→q_liquid→q_air→air field.
 * ========================================================================== */
const {
  Badge: ABadge,
  Button: AButton
} = window.RedDotAIDesignSystem_436b3f;
const {
  LeftPanel,
  RightPanel,
  DatacenterScene,
  HUD,
  LiquidDiagram,
  DataSourcesPanel
} = window;
const Sim = window.HybridSim;
const F = o => Object.assign({
  geometry: false,
  air: false,
  thermo: false,
  loads: false,
  liquid: false,
  valve: false,
  coverage: false,
  slice: false,
  metrics: false,
  liquidReadout: false,
  alarms: false,
  statusbar: false,
  ws: false,
  diagram: false,
  diagramFull: false,
  upload: false,
  resilience: false
}, o);
const PHASES = [{
  id: "1",
  tag: "P0",
  days: "Days 1–2",
  name: "Static 3D scene",
  blurb: "Rack geometry, labels and orbit-camera. Positions load once over REST; nothing thermal yet.",
  done: "3D datacenter renders with rack boxes + labels; orbit controls work; static point positions loaded via REST.",
  flags: F({
    geometry: true
  })
}, {
  id: "2",
  tag: "P1",
  days: "Days 3–4",
  name: "Air-side ROM (CFD-based)",
  blurb: "CFD-derived reduced-order air model. Server-load sliders recolor the in-browser point cloud + rack thermography — no positions re-fetched.",
  done: "Changing a server load slider updates 3D point-cloud colors without re-fetching positions. Labeled “Synthetic CFD-like baseline”.",
  flags: F({
    geometry: true,
    air: true,
    thermo: true,
    loads: true,
    slice: true,
    statusbar: true
  })
}, {
  id: "3A",
  tag: "P2",
  days: "Days 5–6",
  name: "Liquid minimal closed loop",
  blurb: "Single pump + CDU + parallel cold plates. compute_heat_removal() gives q_liquid = min(target, capacity). Liquid loop schematic appears.",
  done: "Server-load change drives cold-plate temp + CDU return temp; q_liquid_actual = min(target, capacity) behaves correctly.",
  flags: F({
    geometry: true,
    air: true,
    thermo: true,
    loads: true,
    liquid: true,
    coverage: true,
    slice: true,
    statusbar: true,
    liquidReadout: true,
    diagram: true
  })
}, {
  id: "3B",
  tag: "P5",
  days: "Days 7–9",
  name: "Full hydraulic network",
  blurb: "NetworkX topology + Darcy-Weisbach + Newton solve. Valve control + per-plate flow rates exposed in the network schematic.",
  done: "pytest test_liquid_hydraulics passes — mass conservation at every junction; pressure drop matches Darcy-Weisbach hand calc.",
  flags: F({
    geometry: true,
    air: true,
    thermo: true,
    loads: true,
    liquid: true,
    valve: true,
    coverage: true,
    slice: true,
    statusbar: true,
    liquidReadout: true,
    diagram: true,
    diagramFull: true
  })
}, {
  id: "4",
  tag: "P3",
  days: "Days 10–12",
  name: "Weak coupling + WebSocket",
  blurb: "Full 8-step engine over a live WS stream. Reduce pump RPM → plate temp rises → air field warms proportionally. Reconnect re-fetches static data only.",
  done: "Browser receives sim_frame at cadence; reducing pump RPM raises plate temp and warms the air field proportionally.",
  flags: F({
    geometry: true,
    air: true,
    thermo: true,
    loads: true,
    liquid: true,
    valve: true,
    coverage: true,
    slice: true,
    statusbar: true,
    liquidReadout: true,
    diagram: true,
    diagramFull: true,
    ws: true
  })
}, {
  id: "5",
  tag: "P4",
  days: "Days 13–15",
  name: "Dashboard + controls + solver status",
  blurb: "PUE/WUE gauges, heat-split, cooling margin, rolling chart and the safety-limit alarm panel. Full control surface live.",
  done: "Changing pump RPM moves CDU ΔT in the dashboard; alarm fires when T_plate > cold_plate_max_c from safety_limits.",
  flags: F({
    geometry: true,
    air: true,
    thermo: true,
    loads: true,
    liquid: true,
    valve: true,
    coverage: true,
    slice: true,
    statusbar: true,
    metrics: true,
    alarms: true,
    diagram: true,
    diagramFull: true,
    ws: true
  })
}, {
  id: "6",
  tag: "P6",
  days: "Days 16–17",
  name: "Polish & resilience",
  blurb: "Config upload, point-cloud stride, and graceful solver-failure fallback (last frame preserved, status → “fallback”).",
  done: "Config upload works; solver convergence failure → fallback + solver_status.hydraulic = “fallback”; README quickstart shipped.",
  flags: F({
    geometry: true,
    air: true,
    thermo: true,
    loads: true,
    liquid: true,
    valve: true,
    coverage: true,
    slice: true,
    statusbar: true,
    metrics: true,
    alarms: true,
    diagram: true,
    diagramFull: true,
    ws: true,
    upload: true,
    resilience: true
  })
}];
function PhaseNav({
  phase,
  setPhase
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 3,
      padding: 3,
      background: "var(--surface-sunken)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-lg)"
    }
  }, PHASES.map(p => {
    const on = p.id === phase.id;
    return /*#__PURE__*/React.createElement("button", {
      key: p.id,
      onClick: () => setPhase(p),
      style: {
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        height: 30,
        padding: "0 11px",
        border: `1px solid ${on ? "var(--border)" : "transparent"}`,
        borderRadius: "var(--radius-md)",
        background: on ? "var(--surface)" : "transparent",
        boxShadow: on ? "var(--shadow-sm)" : "none",
        cursor: "pointer",
        fontFamily: "var(--font-sans)",
        fontSize: "0.75rem",
        fontWeight: on ? 700 : 500,
        color: on ? "var(--text)" : "var(--text-secondary)",
        whiteSpace: "nowrap"
      }
    }, /*#__PURE__*/React.createElement("span", null, "Phase ", p.id), /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: "var(--font-mono)",
        fontSize: "0.5625rem",
        fontWeight: 700,
        padding: "1px 4px",
        borderRadius: 4,
        background: on ? "var(--primary-soft-12)" : "transparent",
        color: on ? "var(--primary)" : "var(--text-tertiary)"
      }
    }, p.tag));
  }));
}
function App() {
  const [phase, setPhase] = React.useState(PHASES[5]); // land on Phase 5 (full product)
  const flags = phase.flags;
  const [control, setControl] = React.useState(Sim.defaultControl);
  const [viz, setViz] = React.useState({
    geometry: true,
    air: true,
    slice: false,
    liquid: true,
    thermo: true
  });
  const [selected, setSelected] = React.useState(null);
  const [hovered, setHovered] = React.useState(null);
  const [running, setRunning] = React.useState(false);
  const [speed, setSpeed] = React.useState(5);
  const [clock, setClock] = React.useState(360);
  const [history, setHistory] = React.useState([]);
  const [latency, setLatency] = React.useState(118);
  const [wsLive, setWsLive] = React.useState(false);
  const [diagramOpen, setDiagramOpen] = React.useState(true);
  const [forceFail, setForceFail] = React.useState(false);
  const [dataOpen, setDataOpen] = React.useState(false);
  const points = React.useMemo(() => Sim.makePoints(460), []);
  const state = React.useMemo(() => Sim.solve(control), [control]);

  // sim loop
  React.useEffect(() => {
    if (!running) {
      setWsLive(false);
      return;
    }
    setWsLive(flags.ws);
    const id = setInterval(() => {
      setClock(c => c + 30 * (speed / 5));
      setHistory(h => [...h, {
        tMaxAir: state.metrics.tMaxAir,
        plateMax: state.metrics.plateMax
      }].slice(-60));
      setLatency(105 + Math.round(Math.random() * 40));
    }, 1200 / (speed / 5));
    return () => clearInterval(id);
  }, [running, speed, state, flags.ws]);

  // effective viz gated by phase
  const sceneFlags = {
    air: flags.air && viz.air,
    thermo: flags.thermo && viz.thermo,
    liquid: flags.liquid && viz.liquid,
    slice: flags.air && viz.slice
  };
  const solver = {
    hydraulic: forceFail ? "fallback" : flags.liquid ? "converged" : "idle",
    thermal: flags.liquid ? "ok" : "idle",
    air: flags.air ? "ok" : "idle"
  };
  const reset = () => {
    setControl(Sim.defaultControl());
    setClock(360);
    setHistory([]);
    setSelected(null);
    setForceFail(false);
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      height: "100vh",
      background: "var(--bg)"
    }
  }, /*#__PURE__*/React.createElement("header", {
    style: {
      flex: "0 0 auto",
      height: 58,
      display: "flex",
      alignItems: "center",
      gap: 20,
      padding: "0 16px",
      borderBottom: "1px solid var(--border)",
      background: "var(--surface)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 14,
      flex: "0 0 auto"
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/logos/RedDotAI-Horizontal-Dark.svg",
    alt: "Red Dot AI",
    style: {
      height: 24
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      borderLeft: "1px solid var(--border)",
      paddingLeft: 14,
      lineHeight: 1.2
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: 13,
      fontWeight: 700,
      color: "var(--text)",
      whiteSpace: "nowrap"
    }
  }, "Hybrid Cooling Digital Twin Sandbox"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: 10.5,
      color: "var(--text-tertiary)"
    }
  }, "\u6DF7\u5408\u51B7\u5374\u6570\u5B57\u5B6A\u751F\u6C99\u76D2 \xB7 hybrid_cooling"))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginLeft: "auto"
    }
  }, /*#__PURE__*/React.createElement(PhaseNav, {
    phase: phase,
    setPhase: setPhase
  })), /*#__PURE__*/React.createElement(AButton, {
    variant: "secondary",
    size: "sm",
    iconLeft: /*#__PURE__*/React.createElement("span", null, "\u25A6"),
    onClick: () => setDataOpen(true)
  }, "Data sources")), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: "0 0 auto",
      display: "flex",
      alignItems: "center",
      gap: 14,
      padding: "9px 16px",
      borderBottom: "1px solid var(--border)",
      background: "var(--surface-sunken)"
    }
  }, /*#__PURE__*/React.createElement(ABadge, {
    tone: "primary",
    dot: false
  }, "Phase ", phase.id, " \xB7 ", phase.tag), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: 13,
      fontWeight: 700,
      color: "var(--text)",
      flex: "0 0 auto",
      whiteSpace: "nowrap"
    }
  }, phase.name), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: 12,
      color: "var(--text-secondary)",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap"
    }
  }, phase.blurb), /*#__PURE__*/React.createElement("span", {
    style: {
      marginLeft: "auto",
      flex: "0 0 auto",
      fontFamily: "var(--font-mono)",
      fontSize: 10.5,
      color: "var(--text-tertiary)"
    }
  }, phase.days), flags.resilience && /*#__PURE__*/React.createElement(AButton, {
    variant: forceFail ? "danger" : "ghost",
    size: "sm",
    onClick: () => setForceFail(f => !f)
  }, forceFail ? "Clear fault" : "Inject solver fault")), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      display: "flex",
      minHeight: 0
    }
  }, /*#__PURE__*/React.createElement(LeftPanel, {
    control: control,
    setControl: setControl,
    flags: flags,
    viz: viz,
    setViz: setViz,
    selected: selected,
    phase: phase,
    state: state
  }), /*#__PURE__*/React.createElement("main", {
    style: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
      position: "relative",
      overflow: "hidden"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      position: "relative",
      minHeight: 0,
      background: "#020304"
    }
  }, viz.geometry && /*#__PURE__*/React.createElement(DatacenterScene, {
    state: state,
    control: control,
    points: points,
    flags: sceneFlags,
    selected: selected,
    hovered: hovered,
    onSelect: setSelected,
    onHover: setHovered
  }), flags.air && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      top: 12,
      left: 12,
      display: "flex",
      gap: 8,
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement(ABadge, {
    tone: "info",
    dot: false,
    size: "sm"
  }, "Air ROM"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: 10,
      color: "var(--text-tertiary)",
      background: "rgba(2,3,4,0.6)",
      padding: "3px 7px",
      borderRadius: 5,
      border: "1px solid var(--border)"
    }
  }, "Synthetic CFD-like baseline")), sceneFlags.air && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      top: 12,
      right: 12,
      background: "rgba(2,3,4,0.6)",
      border: "1px solid var(--border)",
      borderRadius: 6,
      padding: "6px 8px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 120,
      height: 8,
      borderRadius: 4,
      background: "linear-gradient(90deg,#2c3c96,#1e8cd2,#2abeaf,#78c85a,#f0c33c,#ef783a,#d42128)"
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      marginTop: 3
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: 8,
      color: "var(--text-tertiary)"
    }
  }, "16\xB0"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: 8,
      color: "var(--text-tertiary)"
    }
  }, "42\xB0C"))), !viz.geometry && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      inset: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "var(--font-sans)",
      fontSize: 13,
      color: "var(--text-tertiary)"
    }
  }, "Geometry hidden"), selected && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      bottom: 12,
      right: 12,
      background: "var(--surface)",
      border: "1px solid var(--primary)",
      borderRadius: 8,
      padding: "8px 12px",
      boxShadow: "var(--shadow-md)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: 11,
      fontWeight: 700,
      color: "var(--primary)"
    }
  }, selected), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: 10,
      color: "var(--text-secondary)",
      marginTop: 2
    }
  }, "load ", Math.round(control.loads[selected] * 100), "% \xB7 q_air ", (state.rackOut[selected].qAir / 1000).toFixed(1), "kW", flags.liquid && ` · plate ${state.rackOut[selected].tPlate.toFixed(0)}°C`)), flags.diagram && viz.liquid && diagramOpen && /*#__PURE__*/React.createElement(LiquidDiagram, {
    state: state,
    control: control,
    full: flags.diagramFull,
    onClose: () => setDiagramOpen(false)
  })), /*#__PURE__*/React.createElement(HUD, {
    running: running,
    onToggle: () => setRunning(r => !r),
    onStep: () => {
      setClock(c => c + 30);
      setHistory(h => [...h, {
        tMaxAir: state.metrics.tMaxAir,
        plateMax: state.metrics.plateMax
      }].slice(-60));
    },
    onReset: reset,
    speed: speed,
    setSpeed: setSpeed,
    clock: clock,
    solver: solver,
    flags: flags,
    latency: latency,
    wsLive: wsLive
  })), /*#__PURE__*/React.createElement(RightPanel, {
    state: state,
    history: history,
    flags: flags
  })), dataOpen && /*#__PURE__*/React.createElement(DataSourcesPanel, {
    phase: phase,
    hall: "2 rows \xD7 4 racks \xB7 8U each \xB7 1 CDU \xB7 1 CRAC",
    onClose: () => setDataOpen(false),
    onShowDiagram: () => {
      setDiagramOpen(true);
      setDataOpen(false);
    }
  }));
}
ReactDOM.createRoot(document.getElementById("root")).render(/*#__PURE__*/React.createElement(App, null));
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/digital-twin-sandbox/app.jsx", error: String((e && e.message) || e) }); }

// ui_kits/digital-twin-sandbox/controls.jsx
try { (() => {
/* ============================================================================
 * Left control panel + shared control widgets (sliders, toggles, section).
 * Drives the simulation control state. Phase flags gate which groups appear.
 * ========================================================================== */
const {
  Switch,
  Badge
} = window.RedDotAIDesignSystem_436b3f;
function Section({
  title,
  hint,
  children
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.6875rem",
      fontWeight: 700,
      letterSpacing: "0.1em",
      textTransform: "uppercase",
      color: "var(--text-tertiary)",
      whiteSpace: "nowrap"
    }
  }, title), hint), children);
}
function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
  accent = "var(--primary)",
  fmt
}) {
  const pct = (value - min) / (max - min) * 100;
  const show = fmt ? fmt(value) : value;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      marginBottom: 5
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.75rem",
      color: "var(--text-secondary)",
      whiteSpace: "nowrap"
    }
  }, label), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.75rem",
      fontWeight: 600,
      color: "var(--text)",
      whiteSpace: "nowrap"
    }
  }, show, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text-tertiary)",
      marginLeft: 2
    }
  }, unit))), /*#__PURE__*/React.createElement("input", {
    type: "range",
    min: min,
    max: max,
    step: step,
    value: value,
    onChange: e => onChange(parseFloat(e.target.value)),
    style: {
      width: "100%",
      height: 4,
      appearance: "none",
      WebkitAppearance: "none",
      borderRadius: 999,
      outline: "none",
      cursor: "pointer",
      background: `linear-gradient(90deg, ${accent} ${pct}%, var(--surface-sunken) ${pct}%)`
    }
  }));
}
function Toggle({
  label,
  checked,
  onChange
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "6px 0"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.8125rem",
      color: "var(--text)"
    }
  }, label), /*#__PURE__*/React.createElement(Switch, {
    checked: checked,
    onChange: onChange
  }));
}
function LeftPanel({
  control,
  setControl,
  flags,
  viz,
  setViz,
  selected,
  phase,
  state
}) {
  const racks = window.HybridSim.RACKS;
  const setLoad = (id, v) => setControl(c => ({
    ...c,
    loads: {
      ...c.loads,
      [id]: v
    }
  }));
  const setCov = (id, v) => setControl(c => ({
    ...c,
    coverage: {
      ...c.coverage,
      [id]: v
    }
  }));
  const setValve = (id, v) => setControl(c => ({
    ...c,
    valves: {
      ...c.valves,
      [id]: v
    }
  }));
  const meanValve = () => {
    const vals = Object.values(control.valves || {});
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 1;
  };
  const setAllValves = v => {
    const valves = {};
    racks.forEach(r => valves[r.id] = v);
    setControl(c => ({
      ...c,
      valves
    }));
  };
  const globalLoad = () => {
    const vals = Object.values(control.loads);
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };
  const setGlobalLoad = v => {
    const loads = {};
    racks.forEach(r => loads[r.id] = v);
    setControl(c => ({
      ...c,
      loads
    }));
  };
  return /*#__PURE__*/React.createElement("aside", {
    style: {
      width: 280,
      flex: "0 0 280px",
      background: "var(--surface)",
      borderRight: "1px solid var(--border)",
      padding: "16px 16px 24px",
      overflowY: "auto",
      boxSizing: "border-box"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.8125rem",
      fontWeight: 700,
      color: "var(--text)"
    }
  }, "Controls"), /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral",
    dot: false,
    size: "sm"
  }, phase.tag)), flags.loads && /*#__PURE__*/React.createElement(Section, {
    title: "Server load"
  }, /*#__PURE__*/React.createElement(Slider, {
    label: "All racks",
    value: globalLoad(),
    min: 0,
    max: 1,
    step: 0.01,
    unit: "%",
    onChange: setGlobalLoad,
    fmt: v => Math.round(v * 100)
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 1,
      background: "var(--divider)",
      margin: "8px 0 12px"
    }
  }), racks.map(r => /*#__PURE__*/React.createElement(Slider, {
    key: r.id,
    label: r.id,
    value: control.loads[r.id],
    min: 0,
    max: 1,
    step: 0.01,
    unit: "%",
    accent: selected === r.id ? "var(--primary)" : "var(--viz-air)",
    onChange: v => setLoad(r.id, v),
    fmt: v => Math.round(v * 100)
  }))), flags.liquid && /*#__PURE__*/React.createElement(Section, {
    title: "Liquid loop",
    hint: /*#__PURE__*/React.createElement(Badge, {
      tone: "info",
      dot: false,
      size: "sm"
    }, "CDU-1")
  }, /*#__PURE__*/React.createElement(Slider, {
    label: "Pump RPM",
    value: control.pump,
    min: 0.2,
    max: 1,
    step: 0.01,
    unit: "%",
    accent: "var(--viz-liquid)",
    onChange: v => setControl(c => ({
      ...c,
      pump: v
    })),
    fmt: v => Math.round(v * 100)
  }), flags.valve && /*#__PURE__*/React.createElement(Slider, {
    label: "All branch valves",
    value: meanValve(),
    min: 0.1,
    max: 1,
    step: 0.01,
    unit: "%",
    accent: "var(--viz-liquid)",
    onChange: setAllValves,
    fmt: v => Math.round(v * 100)
  }), /*#__PURE__*/React.createElement(Slider, {
    label: "CDU supply temp",
    value: control.cduSupply,
    min: 12,
    max: 28,
    step: 0.5,
    unit: "\xB0C",
    accent: "var(--viz-cool)",
    onChange: v => setControl(c => ({
      ...c,
      cduSupply: v
    })),
    fmt: v => v.toFixed(1)
  })), flags.air && /*#__PURE__*/React.createElement(Section, {
    title: "Air side"
  }, /*#__PURE__*/React.createElement(Slider, {
    label: "CRAC setpoint",
    value: control.cracSetpoint,
    min: 16,
    max: 28,
    step: 0.5,
    unit: "\xB0C",
    accent: "var(--viz-cool)",
    onChange: v => setControl(c => ({
      ...c,
      cracSetpoint: v
    })),
    fmt: v => v.toFixed(1)
  })), (flags.coverage || flags.valve && selected) && /*#__PURE__*/React.createElement(Section, {
    title: "Rack detail",
    hint: selected ? /*#__PURE__*/React.createElement(Badge, {
      tone: "primary",
      dot: false,
      size: "sm"
    }, selected) : null
  }, selected ? /*#__PURE__*/React.createElement(React.Fragment, null, flags.coverage && /*#__PURE__*/React.createElement(Slider, {
    label: "Liquid coverage target",
    value: control.coverage[selected],
    min: 0,
    max: 1,
    step: 0.01,
    unit: "%",
    accent: "var(--primary)",
    onChange: v => setCov(selected, v),
    fmt: v => Math.round(v * 100)
  }), flags.valve && /*#__PURE__*/React.createElement(Slider, {
    label: "Branch valve",
    value: (control.valves && control.valves[selected]) ?? 1,
    min: 0.1,
    max: 1,
    step: 0.01,
    unit: "%",
    accent: "var(--viz-liquid)",
    onChange: v => setValve(selected, v),
    fmt: v => Math.round(v * 100)
  }), state && state.rackOut[selected] && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 14,
      marginTop: 4,
      padding: "8px 10px",
      borderRadius: 8,
      background: "var(--surface-sunken)",
      border: "1px solid var(--border)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.625rem",
      color: "var(--text-secondary)"
    }
  }, "flow ", /*#__PURE__*/React.createElement("b", {
    style: {
      color: "var(--text)"
    }
  }, (state.rackOut[selected].mdot * 1000).toFixed(0)), " g/s"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.625rem",
      color: "var(--text-secondary)"
    }
  }, "plate ", /*#__PURE__*/React.createElement("b", {
    style: {
      color: "var(--text)"
    }
  }, state.rackOut[selected].tPlate.toFixed(0)), "\xB0C"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.625rem",
      color: "var(--text-secondary)"
    }
  }, "cov ", /*#__PURE__*/React.createElement("b", {
    style: {
      color: "var(--text)"
    }
  }, Math.round(state.rackOut[selected].coverageActual * 100)), "%"))) : /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontFamily: "var(--font-sans)",
      fontSize: "0.75rem",
      color: "var(--text-tertiary)",
      lineHeight: 1.5
    }
  }, "Click a rack in the viewport to balance its branch valve and liquid coverage target.")), /*#__PURE__*/React.createElement(Section, {
    title: "Visualization"
  }, /*#__PURE__*/React.createElement(Toggle, {
    label: "Geometry",
    checked: viz.geometry,
    onChange: v => setViz(s => ({
      ...s,
      geometry: v
    }))
  }), flags.air && /*#__PURE__*/React.createElement(Toggle, {
    label: "Air field",
    checked: viz.air,
    onChange: v => setViz(s => ({
      ...s,
      air: v
    }))
  }), flags.air && /*#__PURE__*/React.createElement(Toggle, {
    label: "Slice plane",
    checked: viz.slice,
    onChange: v => setViz(s => ({
      ...s,
      slice: v
    }))
  }), flags.liquid && /*#__PURE__*/React.createElement(Toggle, {
    label: "Liquid loop",
    checked: viz.liquid,
    onChange: v => setViz(s => ({
      ...s,
      liquid: v
    }))
  }), flags.thermo && /*#__PURE__*/React.createElement(Toggle, {
    label: "Thermography",
    checked: viz.thermo,
    onChange: v => setViz(s => ({
      ...s,
      thermo: v
    }))
  })));
}
window.LeftPanel = LeftPanel;
window.SandboxUI = {
  Section,
  Slider,
  Toggle
};
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/digital-twin-sandbox/controls.jsx", error: String((e && e.message) || e) }); }

// ui_kits/digital-twin-sandbox/dashboard.jsx
try { (() => {
/* ============================================================================
 * Right dashboard panel — PUE/WUE gauges, supply/return/CDU ΔT, liquid/air
 * split bar, cooling margin, rolling history chart, alarm panel.
 * ========================================================================== */
const {
  Badge: DBadge
} = window.RedDotAIDesignSystem_436b3f;
function Gauge({
  label,
  value,
  min,
  max,
  unit,
  good,
  color = "var(--primary)"
}) {
  const pct = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const R = 30,
    C = 2 * Math.PI * R,
    arc = C * 0.75;
  const dash = arc * pct;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 2
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: "84",
    height: "64",
    viewBox: "0 0 84 64"
  }, /*#__PURE__*/React.createElement("g", {
    transform: "rotate(135 42 38)"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "42",
    cy: "38",
    r: R,
    fill: "none",
    stroke: "var(--surface-sunken)",
    strokeWidth: "7",
    strokeDasharray: `${arc} ${C}`,
    strokeLinecap: "round"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "42",
    cy: "38",
    r: R,
    fill: "none",
    stroke: color,
    strokeWidth: "7",
    strokeDasharray: `${dash} ${C}`,
    strokeLinecap: "round",
    style: {
      transition: "stroke-dasharray 0.4s var(--ease-out)"
    }
  })), /*#__PURE__*/React.createElement("text", {
    x: "42",
    y: "40",
    textAnchor: "middle",
    fontFamily: "var(--font-mono)",
    fontSize: "17",
    fontWeight: "700",
    fill: "var(--text)"
  }, value.toFixed(2)), /*#__PURE__*/React.createElement("text", {
    x: "42",
    y: "53",
    textAnchor: "middle",
    fontFamily: "var(--font-sans)",
    fontSize: "8",
    fill: "var(--text-tertiary)"
  }, unit)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.6875rem",
      fontWeight: 700,
      letterSpacing: "0.06em",
      textTransform: "uppercase",
      color: "var(--text-tertiary)"
    }
  }, label));
}
function MetricRow({
  k,
  v,
  unit,
  tone
}) {
  const col = tone === "warn" ? "var(--warning-fg)" : tone === "error" ? "var(--error-fg)" : tone === "ok" ? "var(--success-fg)" : "var(--text)";
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      padding: "5px 0"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.75rem",
      color: "var(--text-secondary)",
      whiteSpace: "nowrap"
    }
  }, k), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.8125rem",
      fontWeight: 600,
      color: col
    }
  }, v, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text-tertiary)",
      marginLeft: 3,
      fontWeight: 400
    }
  }, unit)));
}
function SplitBar({
  liquid,
  air
}) {
  const lp = liquid / (liquid + air) * 100;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 4
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      height: 22,
      borderRadius: 6,
      overflow: "hidden",
      border: "1px solid var(--border)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: `${lp}%`,
      background: "var(--viz-liquid)",
      transition: "width 0.4s var(--ease-out)",
      display: "flex",
      alignItems: "center",
      paddingLeft: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.625rem",
      fontWeight: 700,
      color: "#fff"
    }
  }, Math.round(lp), "%")), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      background: "var(--viz-air)",
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-end",
      paddingRight: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.625rem",
      fontWeight: 700,
      color: "#fff"
    }
  }, Math.round(100 - lp), "%"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      marginTop: 5
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      fontFamily: "var(--font-sans)",
      fontSize: "0.625rem",
      color: "var(--text-secondary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 8,
      height: 8,
      borderRadius: 2,
      background: "var(--viz-liquid)"
    }
  }), "Liquid"), /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      fontFamily: "var(--font-sans)",
      fontSize: "0.625rem",
      color: "var(--text-secondary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 8,
      height: 8,
      borderRadius: 2,
      background: "var(--viz-air)"
    }
  }), "Air residual")));
}
function RollingChart({
  history
}) {
  const W = 268,
    H = 70,
    pad = 4;
  if (history.length < 2) return /*#__PURE__*/React.createElement("div", {
    style: {
      height: H,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "var(--font-sans)",
      fontSize: "0.6875rem",
      color: "var(--text-tertiary)"
    }
  }, "Collecting\u2026");
  const series = [{
    key: "tMaxAir",
    color: "var(--viz-crit)"
  }, {
    key: "plateMax",
    color: "var(--viz-liquid)"
  }];
  const all = history.flatMap(h => [h.tMaxAir, h.plateMax]);
  const min = Math.min(...all) - 1,
    max = Math.max(...all) + 1,
    range = max - min || 1;
  const x = i => pad + i / (history.length - 1) * (W - pad * 2);
  const y = v => pad + (1 - (v - min) / range) * (H - pad * 2);
  return /*#__PURE__*/React.createElement("svg", {
    width: "100%",
    height: H,
    viewBox: `0 0 ${W} ${H}`,
    preserveAspectRatio: "none"
  }, [0.5].map(g => /*#__PURE__*/React.createElement("line", {
    key: g,
    x1: pad,
    x2: W - pad,
    y1: pad + g * (H - pad * 2),
    y2: pad + g * (H - pad * 2),
    stroke: "var(--divider)",
    strokeWidth: "0.5"
  })), series.map(s => /*#__PURE__*/React.createElement("polyline", {
    key: s.key,
    fill: "none",
    stroke: s.color,
    strokeWidth: "1.6",
    strokeLinejoin: "round",
    points: history.map((h, i) => `${x(i)},${y(h[s.key])}`).join(" ")
  })));
}
function RightPanel({
  state,
  history,
  flags
}) {
  const m = state.metrics;
  const alarms = state.alarms;
  return /*#__PURE__*/React.createElement("aside", {
    style: {
      width: 300,
      flex: "0 0 300px",
      background: "var(--surface)",
      borderLeft: "1px solid var(--border)",
      padding: "16px 16px 24px",
      overflowY: "auto",
      boxSizing: "border-box"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.8125rem",
      fontWeight: 700,
      color: "var(--text)",
      marginBottom: 16
    }
  }, "Live metrics"), flags.metrics ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-around",
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement(Gauge, {
    label: "PUE",
    value: m.pue,
    min: 1,
    max: 2,
    unit: "ratio",
    color: "var(--primary)"
  }), /*#__PURE__*/React.createElement(Gauge, {
    label: "WUE",
    value: m.wue,
    min: 0,
    max: 2,
    unit: "L/kWh",
    color: "var(--viz-liquid)"
  })), flags.liquid && /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.6875rem",
      fontWeight: 700,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "var(--text-tertiary)",
      marginBottom: 6
    }
  }, "Heat split"), /*#__PURE__*/React.createElement(SplitBar, {
    liquid: m.qLiquid,
    air: m.qAir
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      borderTop: "1px solid var(--divider)",
      paddingTop: 8,
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement(MetricRow, {
    k: "IT power",
    v: (m.itPower / 1000).toFixed(1),
    unit: "kW"
  }), flags.liquid && /*#__PURE__*/React.createElement(MetricRow, {
    k: "Coolant supply",
    v: m.cduSupply.toFixed(1),
    unit: "\xB0C"
  }), flags.liquid && /*#__PURE__*/React.createElement(MetricRow, {
    k: "Coolant return",
    v: m.cduReturn.toFixed(1),
    unit: "\xB0C",
    tone: m.cduReturn > 45 ? "warn" : null
  }), flags.liquid && /*#__PURE__*/React.createElement(MetricRow, {
    k: "CDU \u0394T",
    v: m.cduDeltaT.toFixed(1),
    unit: "K"
  }), /*#__PURE__*/React.createElement(MetricRow, {
    k: "Max air inlet",
    v: m.tMaxAir.toFixed(1),
    unit: "\xB0C",
    tone: m.tMaxAir > 30 ? "warn" : null
  }), flags.liquid && /*#__PURE__*/React.createElement(MetricRow, {
    k: "Max plate temp",
    v: m.plateMax.toFixed(1),
    unit: "\xB0C",
    tone: m.plateMax > 60 ? "warn" : null
  }), /*#__PURE__*/React.createElement(MetricRow, {
    k: "Cooling margin",
    v: m.coolingMargin.toFixed(1),
    unit: "K",
    tone: m.coolingMargin < 4 ? "error" : m.coolingMargin < 8 ? "warn" : "ok"
  }), flags.liquid && /*#__PURE__*/React.createElement(MetricRow, {
    k: "Pump efficiency",
    v: m.pumpEff.toFixed(1),
    unit: "W/W"
  })), flags.metrics && /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.6875rem",
      fontWeight: 700,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "var(--text-tertiary)"
    }
  }, "Rolling 10-min"), /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-flex",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.5625rem",
      color: "var(--viz-crit)"
    }
  }, "\u25CF air max"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.5625rem",
      color: "var(--viz-liquid)"
    }
  }, "\u25CF plate max"))), /*#__PURE__*/React.createElement(RollingChart, {
    history: history
  }))) : flags.liquidReadout ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.6875rem",
      fontWeight: 700,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "var(--text-tertiary)",
      marginBottom: 6
    }
  }, "Coupling preview"), /*#__PURE__*/React.createElement(SplitBar, {
    liquid: m.qLiquid,
    air: m.qAir
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      borderTop: "1px solid var(--divider)",
      paddingTop: 8,
      marginTop: 12
    }
  }, /*#__PURE__*/React.createElement(MetricRow, {
    k: "IT power",
    v: (m.itPower / 1000).toFixed(1),
    unit: "kW"
  }), /*#__PURE__*/React.createElement(MetricRow, {
    k: "Coolant supply",
    v: m.cduSupply.toFixed(1),
    unit: "\xB0C"
  }), /*#__PURE__*/React.createElement(MetricRow, {
    k: "Coolant return",
    v: m.cduReturn.toFixed(1),
    unit: "\xB0C",
    tone: m.cduReturn > 45 ? "warn" : null
  }), /*#__PURE__*/React.createElement(MetricRow, {
    k: "CDU \u0394T",
    v: m.cduDeltaT.toFixed(1),
    unit: "K"
  }), /*#__PURE__*/React.createElement(MetricRow, {
    k: "Max plate temp",
    v: m.plateMax.toFixed(1),
    unit: "\xB0C",
    tone: m.plateMax > 60 ? "warn" : null
  }), /*#__PURE__*/React.createElement(MetricRow, {
    k: "Max air inlet",
    v: m.tMaxAir.toFixed(1),
    unit: "\xB0C",
    tone: m.tMaxAir > 30 ? "warn" : null
  })), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: "12px 0 0",
      fontFamily: "var(--font-sans)",
      fontSize: "0.6875rem",
      color: "var(--text-tertiary)",
      lineHeight: 1.5
    }
  }, "Full PUE/WUE gauges, rolling chart and alarm panel arrive in ", /*#__PURE__*/React.createElement("b", {
    style: {
      color: "var(--text-secondary)"
    }
  }, "Phase 5"), ".")) : /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "20px 0",
      fontFamily: "var(--font-sans)",
      fontSize: "0.8125rem",
      color: "var(--text-tertiary)",
      lineHeight: 1.6
    }
  }, flags.air ? /*#__PURE__*/React.createElement("span", null, "Air ROM active \u2014 only ", /*#__PURE__*/React.createElement("b", {
    style: {
      color: "var(--text-secondary)"
    }
  }, "t_min / t_max"), " are exposed this phase.", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("br", null), "T min ", m.tMinAir.toFixed(1), "\xB0C \xB7 T max ", m.tMaxAir.toFixed(1), "\xB0C") : /*#__PURE__*/React.createElement("span", null, "Dashboard metrics light up from ", /*#__PURE__*/React.createElement("b", {
    style: {
      color: "var(--text-secondary)"
    }
  }, "Phase 5"), ".")), flags.alarms && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.6875rem",
      fontWeight: 700,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "var(--text-tertiary)"
    }
  }, "Alarms"), /*#__PURE__*/React.createElement(DBadge, {
    tone: alarms.length ? "error" : "success",
    size: "sm"
  }, alarms.length ? `${alarms.length} active` : "All clear")), alarms.length === 0 ? /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "10px 12px",
      borderRadius: 8,
      border: "1px solid var(--border)",
      background: "var(--success-soft)",
      fontFamily: "var(--font-sans)",
      fontSize: "0.75rem",
      color: "var(--success-fg)"
    }
  }, "All systems within safety limits.") : alarms.map((a, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: "flex",
      gap: 8,
      padding: "8px 10px",
      marginBottom: 6,
      borderRadius: 8,
      border: `1px solid ${a.sev === "error" ? "var(--error)" : "var(--warning)"}`,
      background: a.sev === "error" ? "var(--error-soft)" : "var(--warning-soft)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 6,
      height: 6,
      borderRadius: 999,
      background: a.sev === "error" ? "var(--error)" : "var(--warning)",
      marginTop: 5,
      flex: "0 0 auto",
      animation: "hcBlink 1.2s ease-in-out infinite"
    }
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.625rem",
      fontWeight: 700,
      color: a.sev === "error" ? "var(--error-fg)" : "var(--warning-fg)",
      letterSpacing: "0.04em"
    }
  }, a.code), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.6875rem",
      color: "var(--text-secondary)",
      marginTop: 1
    }
  }, a.msg))))));
}
window.RightPanel = RightPanel;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/digital-twin-sandbox/dashboard.jsx", error: String((e && e.message) || e) }); }

// ui_kits/digital-twin-sandbox/datapanel.jsx
try { (() => {
/* ============================================================================
 * Data Sources panel — makes the "load-once" inputs explicit, answering where
 * the DC hall floor plan (geometry) and the CDU primary/secondary P&ID
 * (liquid_topology) are loaded from. Mirrors PLAN.md's REST contract:
 *   GET /api/geometry/scene      → {boxes, hall}      (floor plan, load once)
 *   GET /api/air/points/static   → {count, positions} (load once)
 *   GET /api/liquid/topology     → {nodes, edges}     (P&ID, load once)
 *   POST /api/config/upload      → replace hybrid_dc_demo.json
 * ========================================================================== */
const {
  Badge: DSBadge,
  Button: DSButton
} = window.RedDotAIDesignSystem_436b3f;
function SourceRow({
  icon,
  name,
  sub,
  endpoint,
  section,
  status,
  onView,
  viewable
}) {
  const st = status === "loaded" ? {
    tone: "success",
    t: "Loaded"
  } : status === "pending" ? {
    tone: "warning",
    t: "Not loaded"
  } : {
    tone: "neutral",
    t: "—"
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "flex-start",
      gap: 12,
      padding: "12px 14px",
      borderBottom: "1px solid var(--divider)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 30,
      height: 30,
      flex: "0 0 auto",
      borderRadius: 8,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--surface-sunken)",
      border: "1px solid var(--border)",
      fontSize: 15,
      color: "var(--primary)"
    }
  }, icon), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.8125rem",
      fontWeight: 700,
      color: "var(--text)",
      whiteSpace: "nowrap"
    }
  }, name), /*#__PURE__*/React.createElement(DSBadge, {
    tone: st.tone,
    size: "sm",
    dot: status === "loaded"
  }, st.t), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.5625rem",
      color: "var(--text-tertiary)",
      marginLeft: "auto"
    }
  }, section)), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: "3px 0 6px",
      fontFamily: "var(--font-sans)",
      fontSize: "0.75rem",
      color: "var(--text-secondary)",
      lineHeight: 1.45
    }
  }, sub), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("code", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.625rem",
      color: "var(--viz-liquid)",
      background: "var(--surface-sunken)",
      padding: "2px 6px",
      borderRadius: 4,
      border: "1px solid var(--border)"
    }
  }, endpoint), viewable && /*#__PURE__*/React.createElement(DSButton, {
    variant: "ghost",
    size: "sm",
    onClick: onView
  }, "View \u2192"))));
}
function DataSourcesPanel({
  phase,
  onClose,
  onShowDiagram,
  hall
}) {
  const f = phase.flags;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      inset: 0,
      background: "rgba(2,3,4,0.55)",
      backdropFilter: "blur(1px)",
      zIndex: 20,
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    },
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    onClick: e => e.stopPropagation(),
    style: {
      width: 560,
      maxHeight: "86%",
      display: "flex",
      flexDirection: "column",
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-xl)",
      boxShadow: "var(--shadow-overlay)",
      overflow: "hidden"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "16px 18px",
      borderBottom: "1px solid var(--border)"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.9375rem",
      fontWeight: 700,
      color: "var(--text)"
    }
  }, "Data sources"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.75rem",
      color: "var(--text-secondary)",
      marginTop: 1
    }
  }, "Loaded once from ", /*#__PURE__*/React.createElement("code", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.6875rem",
      color: "var(--viz-liquid)"
    }
  }, "hybrid_dc_demo.json"), " over REST \u2014 never re-fetched on control changes.")), /*#__PURE__*/React.createElement("span", {
    onClick: onClose,
    style: {
      cursor: "pointer",
      color: "var(--text-tertiary)",
      fontSize: 18,
      lineHeight: 1,
      marginLeft: "auto"
    }
  }, "\u2715")), /*#__PURE__*/React.createElement("div", {
    style: {
      overflowY: "auto"
    }
  }, /*#__PURE__*/React.createElement(SourceRow, {
    icon: "\u25A6",
    name: "DC hall floor plan",
    section: "geometry",
    sub: `Rack grid, hall bounds, CRAC placement — parsed by geometry_parser.py and built into the 3D scene graph. Current: ${hall}.`,
    endpoint: "GET /api/geometry/scene",
    status: "loaded",
    viewable: true
  }), /*#__PURE__*/React.createElement(SourceRow, {
    icon: "\u25CC",
    name: "Air point-cloud positions",
    section: "air_model",
    sub: "Static sample positions for the air-temperature field. Loaded once; only colors update each frame from the ROM.",
    endpoint: "GET /api/air/points/static",
    status: f.air ? "loaded" : "pending"
  }), /*#__PURE__*/React.createElement(SourceRow, {
    icon: "\u25C8",
    name: "CDU primary / secondary P&ID",
    section: "liquid_topology",
    sub: "The liquid network: nodes + edges for pump, CDU heat exchanger, manifolds, per-branch valves and cold plates \u2014 drives the 2D loop diagram. Same edge-list schema as DiffLiquidTwin's liquid_dc_v2.json.",
    endpoint: "GET /api/liquid/topology",
    status: f.liquid ? "loaded" : "pending",
    viewable: f.diagram,
    onView: onShowDiagram
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "14px 18px",
      borderTop: "1px solid var(--border)",
      background: "var(--surface-sunken)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.8125rem",
      fontWeight: 700,
      color: "var(--text)"
    }
  }, "Replace configuration"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.6875rem",
      color: "var(--text-secondary)"
    }
  }, "Upload a new floor plan + topology bundle", f.upload ? "" : " — available from Phase 6", ".")), /*#__PURE__*/React.createElement("code", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.625rem",
      color: "var(--viz-liquid)"
    }
  }, "POST /api/config/upload"), /*#__PURE__*/React.createElement(DSButton, {
    variant: f.upload ? "primary" : "secondary",
    size: "sm",
    disabled: !f.upload
  }, "Upload config"))));
}
window.DataSourcesPanel = DataSourcesPanel;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/digital-twin-sandbox/datapanel.jsx", error: String((e && e.message) || e) }); }

// ui_kits/digital-twin-sandbox/hud.jsx
try { (() => {
/* ============================================================================
 * Bottom HUD (playback + speed + sim clock), solver status bar, and the
 * floating 2D liquid-loop diagram (CDU → manifold → cold plates → return).
 * ========================================================================== */
const {
  Button: HButton
} = window.RedDotAIDesignSystem_436b3f;
const {
  tempColor: hcTempColor
} = window.HybridSim;
function fmtClock(s) {
  const m = Math.floor(s / 60),
    sec = Math.floor(s % 60);
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}
function StatusChip({
  label,
  status
}) {
  const map = {
    converged: {
      c: "var(--success)",
      t: "Converged"
    },
    ok: {
      c: "var(--success)",
      t: "OK"
    },
    warning: {
      c: "var(--warning)",
      t: "Warning"
    },
    fallback: {
      c: "var(--warning)",
      t: "Fallback"
    },
    failed: {
      c: "var(--error)",
      t: "Failed"
    },
    idle: {
      c: "var(--text-tertiary)",
      t: "Idle"
    }
  };
  const s = map[status] || map.idle;
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.6875rem",
      color: "var(--text-tertiary)"
    }
  }, label), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 6,
      height: 6,
      borderRadius: 999,
      background: s.c
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.6875rem",
      fontWeight: 600,
      color: "var(--text-secondary)"
    }
  }, s.t));
}
function HUD({
  running,
  onToggle,
  onStep,
  onReset,
  speed,
  setSpeed,
  clock,
  solver,
  flags,
  latency,
  wsLive
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      flex: "0 0 auto",
      borderTop: "1px solid var(--border)",
      background: "var(--surface)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 14,
      padding: "9px 16px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6
    }
  }, /*#__PURE__*/React.createElement(HButton, {
    variant: running ? "secondary" : "primary",
    size: "sm",
    onClick: onToggle
  }, running ? "⏸ Pause" : "▶ Play"), /*#__PURE__*/React.createElement(HButton, {
    variant: "secondary",
    size: "sm",
    onClick: onStep
  }, "\u23ED Step"), /*#__PURE__*/React.createElement(HButton, {
    variant: "ghost",
    size: "sm",
    onClick: onReset
  }, "\u21BA Reset")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 4,
      marginLeft: 4
    }
  }, [1, 5, 10].map(sp => /*#__PURE__*/React.createElement("button", {
    key: sp,
    onClick: () => setSpeed(sp),
    style: {
      height: 28,
      padding: "0 10px",
      borderRadius: 6,
      cursor: "pointer",
      border: `1px solid ${speed === sp ? "var(--primary)" : "var(--border)"}`,
      background: speed === sp ? "var(--primary-soft-12)" : "transparent",
      fontFamily: "var(--font-mono)",
      fontSize: "0.75rem",
      fontWeight: 600,
      color: speed === sp ? "var(--primary)" : "var(--text-secondary)"
    }
  }, sp, "\xD7"))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginLeft: "auto",
      display: "flex",
      alignItems: "center",
      gap: 16
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.6875rem",
      color: "var(--text-tertiary)"
    }
  }, "Sim time"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.9375rem",
      fontWeight: 700,
      color: "var(--text)"
    }
  }, fmtClock(clock)))), flags.statusbar && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 18,
      padding: "7px 16px",
      borderTop: "1px solid var(--divider)",
      background: "var(--surface-sunken)",
      flexWrap: "wrap"
    }
  }, flags.liquid && /*#__PURE__*/React.createElement(StatusChip, {
    label: "Hydraulic",
    status: solver.hydraulic
  }), flags.liquid && /*#__PURE__*/React.createElement(StatusChip, {
    label: "Thermal ODE",
    status: solver.thermal
  }), flags.air && /*#__PURE__*/React.createElement(StatusChip, {
    label: "Air ROM",
    status: solver.air
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginLeft: "auto",
      display: "flex",
      alignItems: "center",
      gap: 16
    }
  }, flags.ws && /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 6,
      height: 6,
      borderRadius: 999,
      background: wsLive ? "var(--success)" : "var(--text-tertiary)",
      animation: wsLive ? "hcBlink 1.4s ease-in-out infinite" : "none"
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.6875rem",
      color: "var(--text-secondary)"
    }
  }, "WS ", wsLive ? "live" : "idle")), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.6875rem",
      color: "var(--text-secondary)"
    }
  }, speed.toFixed(1), "\xD7"), flags.ws && /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "0.6875rem",
      color: "var(--text-secondary)"
    }
  }, latency, "ms"))));
}

/* ---- 2D liquid loop diagram (floating) ---------------------------------- */
function Valve({
  cx,
  cy,
  open,
  vertical
}) {
  // bowtie isolation-valve symbol; fades + outlines when throttled
  const s = 5;
  const pts = vertical ? `${cx - s},${cy - s} ${cx + s},${cy - s} ${cx - s},${cy + s} ${cx + s},${cy + s}` : `${cx - s},${cy - s} ${cx - s},${cy + s} ${cx + s},${cy - s} ${cx + s},${cy + s}`;
  const col = open > 0.85 ? "var(--viz-cool)" : open > 0.4 ? "var(--viz-warn)" : "var(--viz-crit)";
  return /*#__PURE__*/React.createElement("polygon", {
    points: pts,
    fill: open > 0.15 ? col : "none",
    stroke: col,
    strokeWidth: "1",
    opacity: 0.4 + open * 0.6
  });
}
function LiquidDiagram({
  state,
  control,
  full,
  onClose
}) {
  const racks = window.HybridSim.RACKS;
  const [mode, setMode] = React.useState("loop"); // "loop" | "pid"
  const m = state.metrics;
  const pid = mode === "pid";
  const W = pid ? 384 : 352;
  const plateTop = 60,
    plateGap = 18;
  const plateBot = plateTop + (racks.length - 1) * plateGap;
  const cduY = plateBot + 26; // CDU heat-exchanger band
  const primY = cduY + 50; // primary loop band
  const H = pid ? primY + 56 : cduY + 34;
  const supX = 38,
    retX = W - 38;
  const plateY = i => plateTop + i * plateGap;
  const supCol = hcTempColor(m.cduSupply),
    retCol = hcTempColor(m.cduReturn);
  const Seg = ({
    id,
    label
  }) => /*#__PURE__*/React.createElement("button", {
    onClick: () => setMode(id),
    style: {
      height: 20,
      padding: "0 8px",
      borderRadius: 5,
      cursor: "pointer",
      border: `1px solid ${mode === id ? "var(--primary)" : "transparent"}`,
      background: mode === id ? "var(--primary-soft-12)" : "transparent",
      fontFamily: "var(--font-sans)",
      fontSize: "0.625rem",
      fontWeight: 700,
      color: mode === id ? "var(--primary)" : "var(--text-tertiary)"
    }
  }, label);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      left: 16,
      bottom: 16,
      width: W,
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-lg)",
      boxShadow: "var(--shadow-overlay)",
      overflow: "hidden",
      zIndex: 5
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "8px 10px 8px 12px",
      borderBottom: "1px solid var(--border)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.6875rem",
      fontWeight: 700,
      letterSpacing: "0.06em",
      textTransform: "uppercase",
      color: "var(--text-secondary)",
      whiteSpace: "nowrap"
    }
  }, "Liquid loop"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 2,
      marginLeft: "auto",
      padding: 2,
      background: "var(--surface-sunken)",
      borderRadius: 6
    }
  }, /*#__PURE__*/React.createElement(Seg, {
    id: "loop",
    label: "Secondary"
  }), /*#__PURE__*/React.createElement(Seg, {
    id: "pid",
    label: "P&ID"
  })), /*#__PURE__*/React.createElement("span", {
    onClick: onClose,
    style: {
      cursor: "pointer",
      color: "var(--text-tertiary)",
      fontSize: 14,
      lineHeight: 1,
      marginLeft: 4
    }
  }, "\u2715")), /*#__PURE__*/React.createElement("svg", {
    width: "100%",
    height: H,
    viewBox: `0 0 ${W} ${H}`
  }, /*#__PURE__*/React.createElement("text", {
    x: 12,
    y: plateTop - 24,
    fontFamily: "var(--font-sans)",
    fontSize: "8",
    fontWeight: "700",
    letterSpacing: "0.08em",
    fill: "var(--text-tertiary)"
  }, "SECONDARY \xB7 TCS LOOP"), /*#__PURE__*/React.createElement("line", {
    x1: supX,
    y1: plateTop - 12,
    x2: supX,
    y2: cduY,
    stroke: supCol,
    strokeWidth: "4"
  }), /*#__PURE__*/React.createElement("line", {
    x1: retX,
    y1: plateTop - 12,
    x2: retX,
    y2: cduY,
    stroke: retCol,
    strokeWidth: "4"
  }), /*#__PURE__*/React.createElement("text", {
    x: supX,
    y: plateTop - 18,
    textAnchor: "middle",
    fontFamily: "var(--font-mono)",
    fontSize: "8",
    fill: "var(--viz-cool)"
  }, "SUP ", m.cduSupply.toFixed(0), "\xB0"), /*#__PURE__*/React.createElement("text", {
    x: retX,
    y: plateTop - 18,
    textAnchor: "middle",
    fontFamily: "var(--font-mono)",
    fontSize: "8",
    fill: "var(--viz-hot)"
  }, "RET ", m.cduReturn.toFixed(0), "\xB0"), /*#__PURE__*/React.createElement("circle", {
    cx: supX,
    cy: plateTop - 12,
    r: "7",
    fill: "var(--surface)",
    stroke: "var(--viz-liquid)",
    strokeWidth: "1.5"
  }), /*#__PURE__*/React.createElement("text", {
    x: supX,
    y: plateTop - 9,
    textAnchor: "middle",
    fontFamily: "var(--font-mono)",
    fontSize: "8",
    fill: "var(--viz-liquid)"
  }, "P"), /*#__PURE__*/React.createElement("text", {
    x: supX + 13,
    y: plateTop - 9,
    fontFamily: "var(--font-mono)",
    fontSize: "7",
    fill: "var(--text-tertiary)"
  }, Math.round(control.pump * 100), "%"), racks.map((r, i) => {
    const y = plateY(i);
    const o = state.rackOut[r.id];
    const col = hcTempColor(o.tPlate);
    const vOpen = o.valve ?? 1;
    return /*#__PURE__*/React.createElement("g", {
      key: r.id
    }, /*#__PURE__*/React.createElement("line", {
      x1: supX,
      y1: y,
      x2: supX + 64,
      y2: y,
      stroke: supCol,
      strokeWidth: "2",
      opacity: 0.35 + vOpen * 0.65
    }), full && /*#__PURE__*/React.createElement(Valve, {
      cx: supX + 30,
      cy: y,
      open: vOpen
    }), /*#__PURE__*/React.createElement("rect", {
      x: supX + 64,
      y: y - 6,
      width: "52",
      height: "12",
      rx: "2",
      fill: col,
      stroke: "rgba(0,0,0,0.3)",
      strokeWidth: "0.5"
    }), /*#__PURE__*/React.createElement("text", {
      x: supX + 90,
      y: y + 3,
      textAnchor: "middle",
      fontFamily: "var(--font-mono)",
      fontSize: "7",
      fontWeight: "700",
      fill: "#000"
    }, r.id), /*#__PURE__*/React.createElement("line", {
      x1: supX + 116,
      y1: y,
      x2: retX,
      y2: y,
      stroke: col,
      strokeWidth: "2",
      opacity: "0.8"
    }), /*#__PURE__*/React.createElement("text", {
      x: retX - 4,
      y: y - 4,
      textAnchor: "end",
      fontFamily: "var(--font-mono)",
      fontSize: "6.5",
      fill: "var(--text-tertiary)"
    }, (o.mdot * 1000).toFixed(0), "g/s"), full && /*#__PURE__*/React.createElement("text", {
      x: supX + 30,
      y: y - 6,
      textAnchor: "middle",
      fontFamily: "var(--font-mono)",
      fontSize: "6",
      fill: "var(--text-tertiary)"
    }, Math.round(vOpen * 100), "%"));
  }), /*#__PURE__*/React.createElement("rect", {
    x: supX - 12,
    y: cduY,
    width: retX - supX + 24,
    height: "20",
    rx: "3",
    fill: "#0e1b2a",
    stroke: "var(--viz-liquid)",
    strokeWidth: "1.2"
  }), pid && [0, 1, 2, 3].map(k => /*#__PURE__*/React.createElement("line", {
    key: k,
    x1: supX - 6 + k * 18,
    y1: cduY + 2,
    x2: supX + 6 + k * 18,
    y2: cduY + 18,
    stroke: "var(--viz-liquid)",
    strokeWidth: "0.8",
    opacity: "0.5"
  })), /*#__PURE__*/React.createElement("text", {
    x: W / 2,
    y: cduY + 13,
    textAnchor: "middle",
    fontFamily: "var(--font-mono)",
    fontSize: "8.5",
    fill: "var(--viz-liquid)"
  }, "CDU-1 ", pid ? "/ HX" : "", " \xB7 \u0394T ", m.cduDeltaT.toFixed(1), "K"), pid && /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("text", {
    x: 12,
    y: cduY + 36,
    fontFamily: "var(--font-sans)",
    fontSize: "8",
    fontWeight: "700",
    letterSpacing: "0.08em",
    fill: "var(--text-tertiary)"
  }, "PRIMARY \xB7 FACILITY WATER"), /*#__PURE__*/React.createElement("line", {
    x1: supX + 26,
    y1: cduY + 20,
    x2: supX + 26,
    y2: primY,
    stroke: "var(--viz-cool)",
    strokeWidth: "3"
  }), /*#__PURE__*/React.createElement("line", {
    x1: retX - 26,
    y1: cduY + 20,
    x2: retX - 26,
    y2: primY,
    stroke: "var(--viz-warn)",
    strokeWidth: "3"
  }), /*#__PURE__*/React.createElement("line", {
    x1: supX + 26,
    y1: primY,
    x2: W / 2 - 34,
    y2: primY,
    stroke: "var(--viz-cool)",
    strokeWidth: "3"
  }), /*#__PURE__*/React.createElement("line", {
    x1: retX - 26,
    y1: primY,
    x2: W / 2 + 34,
    y2: primY,
    stroke: "var(--viz-warn)",
    strokeWidth: "3"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: supX + 26,
    cy: primY,
    r: "6",
    fill: "var(--surface)",
    stroke: "var(--viz-liquid)",
    strokeWidth: "1.3"
  }), /*#__PURE__*/React.createElement("text", {
    x: supX + 26,
    y: primY + 2.5,
    textAnchor: "middle",
    fontFamily: "var(--font-mono)",
    fontSize: "7",
    fill: "var(--viz-liquid)"
  }, "P"), /*#__PURE__*/React.createElement("rect", {
    x: W / 2 - 34,
    y: primY - 14,
    width: "68",
    height: "28",
    rx: "4",
    fill: "#0c1722",
    stroke: "var(--viz-cool)",
    strokeWidth: "1.2"
  }), /*#__PURE__*/React.createElement("text", {
    x: W / 2,
    y: primY - 2,
    textAnchor: "middle",
    fontFamily: "var(--font-mono)",
    fontSize: "7.5",
    fill: "var(--viz-cool)"
  }, "CHILLER"), /*#__PURE__*/React.createElement("text", {
    x: W / 2,
    y: primY + 8,
    textAnchor: "middle",
    fontFamily: "var(--font-mono)",
    fontSize: "6.5",
    fill: "var(--text-tertiary)"
  }, "FWS ", (m.cduSupply - 4).toFixed(0), "\xB0 / FWR ", (m.cduReturn - 6).toFixed(0), "\xB0"), /*#__PURE__*/React.createElement("text", {
    x: supX + 30,
    y: cduY + 36,
    fontFamily: "var(--font-mono)",
    fontSize: "6.5",
    fill: "var(--viz-cool)"
  }, "FWS"), /*#__PURE__*/React.createElement("text", {
    x: retX - 44,
    y: cduY + 36,
    fontFamily: "var(--font-mono)",
    fontSize: "6.5",
    fill: "var(--viz-warn)"
  }, "FWR"))));
}
window.HUD = HUD;
window.LiquidDiagram = LiquidDiagram;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/digital-twin-sandbox/hud.jsx", error: String((e && e.message) || e) }); }

// ui_kits/digital-twin-sandbox/scene.jsx
try { (() => {
/* ============================================================================
 * DatacenterScene — SVG isometric stand-in for the Three.js viewport.
 * Renders 2×4 racks as 3D boxes with thermography front faces, an air-temp
 * point cloud, an optional slice plane, and a hover/selected rack. Phase flags
 * gate which layers are visible (geometry / air field / liquid loop / slice).
 * ========================================================================== */
const {
  tempColor
} = window.HybridSim;

// iso projection: world (gx,gy,gz) → screen
const TW = 116,
  TH = 60,
  ZH = 150; // tile width/height, rack height px
function iso(gx, gy, gz, ox, oy) {
  return {
    x: ox + (gx - gy) * (TW / 2),
    y: oy + (gx + gy) * (TH / 2) - gz * ZH
  };
}
function RackBox({
  rack,
  state,
  ox,
  oy,
  selected,
  hovered,
  onSelect,
  onHover,
  showThermo
}) {
  const gx = rack.gx,
    gy = rack.row * 1.35;
  const out = state ? state.rackOut[rack.id] : null;
  const inlet = state ? state.airInlet[rack.id] : 22;

  // 4 base corners + top
  const b00 = iso(gx, gy, 0, ox, oy);
  const b10 = iso(gx + 0.82, gy, 0, ox, oy);
  const b11 = iso(gx + 0.82, gy + 0.82, 0, ox, oy);
  const b01 = iso(gx, gy + 0.82, 0, ox, oy);
  const t00 = iso(gx, gy, 1, ox, oy);
  const t10 = iso(gx + 0.82, gy, 1, ox, oy);
  const t11 = iso(gx + 0.82, gy + 0.82, 1, ox, oy);
  const t01 = iso(gx, gy + 0.82, 1, ox, oy);
  const poly = pts => pts.map(p => `${p.x},${p.y}`).join(" ");
  const topColor = showThermo && out ? tempColor(out.tPlate) : "#1d2433";
  const leftBase = "#10141d",
    rightBase = "#161c28";

  // front (right-facing) face split into 8 server slots, thermography
  const slots = [];
  if (showThermo && out) {
    for (let u = 0; u < 8; u++) {
      const z0 = u / 8,
        z1 = (u + 1) / 8;
      const s0 = iso(gx + 0.82, gy, z0, ox, oy);
      const s1 = iso(gx + 0.82, gy + 0.82, z0, ox, oy);
      const s2 = iso(gx + 0.82, gy + 0.82, z1, ox, oy);
      const s3 = iso(gx + 0.82, gy, z1, ox, oy);
      // server temp: blend plate + inlet, hotter near middle
      const heat = out.tPlate * 0.5 + inlet * 0.5 + (u === 4 ? out.qAir / 2400 : 0);
      slots.push(/*#__PURE__*/React.createElement("polygon", {
        key: u,
        points: poly([s0, s1, s2, s3]),
        fill: tempColor(heat),
        stroke: "rgba(0,0,0,0.25)",
        strokeWidth: "0.5"
      }));
    }
  }
  const ring = selected ? "var(--primary)" : hovered ? "rgba(169,179,255,0.6)" : "transparent";
  return /*#__PURE__*/React.createElement("g", {
    style: {
      cursor: "pointer"
    },
    onMouseEnter: () => onHover(rack.id),
    onMouseLeave: () => onHover(null),
    onClick: () => onSelect(rack.id)
  }, /*#__PURE__*/React.createElement("polygon", {
    points: poly([b00, b01, t01, t00]),
    fill: leftBase,
    stroke: "#0a0d13",
    strokeWidth: "1"
  }), /*#__PURE__*/React.createElement("polygon", {
    points: poly([b01, b11, t11, t01]),
    fill: showThermo ? "none" : rightBase,
    stroke: "#0a0d13",
    strokeWidth: "1"
  }), slots, /*#__PURE__*/React.createElement("polygon", {
    points: poly([b01, b11, t11, t01]),
    fill: "none",
    stroke: ring,
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("polygon", {
    points: poly([t00, t10, t11, t01]),
    fill: topColor,
    stroke: "#0a0d13",
    strokeWidth: "1",
    opacity: showThermo ? 0.92 : 1
  }), /*#__PURE__*/React.createElement("text", {
    x: (b01.x + b11.x) / 2,
    y: b11.y + 14,
    textAnchor: "middle",
    fontFamily: "var(--font-mono)",
    fontSize: "10",
    fill: selected ? "var(--primary)" : "var(--text-tertiary)"
  }, rack.id));
}
function DatacenterScene({
  state,
  control,
  points,
  flags,
  selected,
  hovered,
  onSelect,
  onHover
}) {
  const W = 880,
    H = 560;
  const ox = W / 2 - 40,
    oy = 150;
  const racks = window.HybridSim.RACKS;

  // draw order: back rows first (painter's algorithm by gx+gy)
  const ordered = [...racks].sort((a, b) => a.gx + a.row * 1.35 - (b.gx + b.row * 1.35));

  // hall floor
  const f00 = iso(-0.3, -0.3, 0, ox, oy),
    f10 = iso(4.1, -0.3, 0, ox, oy);
  const f11 = iso(4.1, 2.5, 0, ox, oy),
    f01 = iso(-0.3, 2.5, 0, ox, oy);
  const fp = [f00, f10, f11, f01].map(p => `${p.x},${p.y}`).join(" ");

  // air points projected + colored
  const projPts = flags.air ? points.map(p => {
    const s = iso(p.gx, p.gy * 1.35, 0.15 + p.gz * 0.9, ox, oy);
    const t = window.HybridSim.sampleAir(state, control, p.gx, p.gy * 1.35, p.gz);
    return {
      x: s.x,
      y: s.y,
      depth: p.gx + p.gy,
      t
    };
  }).sort((a, b) => a.depth - b.depth) : [];
  return /*#__PURE__*/React.createElement("svg", {
    viewBox: `0 0 ${W} ${H}`,
    width: "100%",
    height: "100%",
    style: {
      display: "block"
    }
  }, /*#__PURE__*/React.createElement("defs", null, /*#__PURE__*/React.createElement("radialGradient", {
    id: "hallGlow",
    cx: "50%",
    cy: "40%",
    r: "70%"
  }, /*#__PURE__*/React.createElement("stop", {
    offset: "0%",
    stopColor: "#0c1119"
  }), /*#__PURE__*/React.createElement("stop", {
    offset: "100%",
    stopColor: "#020304"
  }))), /*#__PURE__*/React.createElement("rect", {
    x: "0",
    y: "0",
    width: W,
    height: H,
    fill: "url(#hallGlow)"
  }), /*#__PURE__*/React.createElement("polygon", {
    points: fp,
    fill: "#0a0e15",
    stroke: "#1b2230",
    strokeWidth: "1"
  }), [0, 1, 2, 3, 4].map(g => {
    const a = iso(g, -0.3, 0, ox, oy),
      b = iso(g, 2.5, 0, ox, oy);
    return /*#__PURE__*/React.createElement("line", {
      key: "gx" + g,
      x1: a.x,
      y1: a.y,
      x2: b.x,
      y2: b.y,
      stroke: "#141a25",
      strokeWidth: "1"
    });
  }), [-0.3, 0.55, 1.4, 2.5].map((g, i) => {
    const a = iso(-0.3, g, 0, ox, oy),
      b = iso(4.1, g, 0, ox, oy);
    return /*#__PURE__*/React.createElement("line", {
      key: "gy" + i,
      x1: a.x,
      y1: a.y,
      x2: b.x,
      y2: b.y,
      stroke: "#141a25",
      strokeWidth: "1"
    });
  }), flags.air && (() => {
    const c = iso(-0.15, 2.7, 0.0, ox, oy);
    return /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("rect", {
      x: c.x - 26,
      y: c.y - 44,
      width: "52",
      height: "44",
      rx: "3",
      fill: "#11203a",
      stroke: "var(--viz-liquid)",
      strokeWidth: "1"
    }), /*#__PURE__*/React.createElement("text", {
      x: c.x,
      y: c.y - 20,
      textAnchor: "middle",
      fontFamily: "var(--font-mono)",
      fontSize: "8",
      fill: "var(--viz-liquid)"
    }, "CRAC"), /*#__PURE__*/React.createElement("text", {
      x: c.x,
      y: c.y - 9,
      textAnchor: "middle",
      fontFamily: "var(--font-mono)",
      fontSize: "8",
      fill: "var(--text-secondary)"
    }, control.cracSetpoint.toFixed(0), "\xB0C"));
  })(), projPts.map((p, i) => /*#__PURE__*/React.createElement("circle", {
    key: i,
    cx: p.x,
    cy: p.y,
    r: "2.4",
    fill: tempColor(p.t),
    opacity: "0.62"
  })), flags.air && flags.slice && (() => {
    const sy = 1.0;
    const a = iso(-0.3, sy, 0, ox, oy),
      b = iso(4.1, sy, 0, ox, oy);
    const c = iso(4.1, sy, 1, ox, oy),
      d = iso(-0.3, sy, 1, ox, oy);
    return /*#__PURE__*/React.createElement("polygon", {
      points: [a, b, c, d].map(p => `${p.x},${p.y}`).join(" "),
      fill: "rgba(169,179,255,0.10)",
      stroke: "var(--primary)",
      strokeWidth: "1",
      strokeDasharray: "4 3"
    });
  })(), ordered.map(r => /*#__PURE__*/React.createElement(RackBox, {
    key: r.id,
    rack: r,
    state: state,
    ox: ox,
    oy: oy,
    selected: selected === r.id,
    hovered: hovered === r.id,
    onSelect: onSelect,
    onHover: onHover,
    showThermo: flags.thermo && !!state
  })), flags.liquid && (() => {
    const c = iso(4.3, 1.0, 0.0, ox, oy);
    return /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("rect", {
      x: c.x - 14,
      y: c.y - 60,
      width: "34",
      height: "60",
      rx: "4",
      fill: "#0e1b2a",
      stroke: "var(--viz-liquid)",
      strokeWidth: "1.5"
    }), /*#__PURE__*/React.createElement("text", {
      x: c.x + 3,
      y: c.y - 32,
      textAnchor: "middle",
      fontFamily: "var(--font-mono)",
      fontSize: "9",
      fill: "var(--viz-liquid)"
    }, "CDU"), state && /*#__PURE__*/React.createElement("text", {
      x: c.x + 3,
      y: c.y - 18,
      textAnchor: "middle",
      fontFamily: "var(--font-mono)",
      fontSize: "8",
      fill: "var(--text-secondary)"
    }, state.metrics.cduSupply.toFixed(0), "/", state.metrics.cduReturn.toFixed(0)));
  })());
}
window.DatacenterScene = DatacenterScene;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/digital-twin-sandbox/scene.jsx", error: String((e && e.message) || e) }); }

// ui_kits/digital-twin-sandbox/sim.js
try { (() => {
/* ============================================================================
 * Hybrid Cooling Digital Twin Sandbox — front-end simulation model.
 * A simplified-but-causally-faithful stand-in for the Python HybridCoolingEngine,
 * so the prototype's controls drive the thermal field exactly as PLAN.md describes:
 *
 *   pump rpm ↓ → mdot ↓ → cold-plate capacity ↓ → q_liquid ↓ → q_air ↑
 *             → air ROM field ↑ → hotspot risk ↑
 *
 * Pure JS, no deps. Exposed as window.HybridSim. Units: SI internally, °C for UI.
 * ========================================================================== */
(function () {
  const CP = 4180; // J/kg·K  water
  const RHO = 992.2;
  const RACK_NOMINAL_W = 40000; // 100% load per rack
  const PLATE_R_TH = 0.0006; // K/W lumped plate film resistance

  // 2 rows × 4 racks. row 0 = A, row 1 = B. gx 0..3
  const RACKS = [];
  for (let row = 0; row < 2; row++) {
    for (let gx = 0; gx < 4; gx++) {
      const id = `${row === 0 ? "A" : "B"}-${String(gx + 1).padStart(2, "0")}`;
      RACKS.push({
        id,
        row,
        gx,
        servers: 8
      });
    }
  }

  // ---- Thermal colormap: cold blue → hot Red Dot --------------------------
  const RAMP = [[16, [44, 60, 150]],
  // deep indigo
  [21, [30, 140, 210]],
  // blue
  [25, [42, 190, 175]],
  // teal
  [29, [120, 200, 90]],
  // green
  [32, [240, 195, 60]],
  // amber
  [36, [239, 120, 58]],
  // orange
  [42, [212, 33, 40]] // Red Dot — hottest
  ];
  function tempColor(c) {
    if (c <= RAMP[0][0]) return rgb(RAMP[0][1]);
    if (c >= RAMP[RAMP.length - 1][0]) return rgb(RAMP[RAMP.length - 1][1]);
    for (let i = 0; i < RAMP.length - 1; i++) {
      const [a, ca] = RAMP[i],
        [b, cb] = RAMP[i + 1];
      if (c >= a && c <= b) {
        const t = (c - a) / (b - a);
        return rgb([Math.round(ca[0] + (cb[0] - ca[0]) * t), Math.round(ca[1] + (cb[1] - ca[1]) * t), Math.round(ca[2] + (cb[2] - ca[2]) * t)]);
      }
    }
    return rgb(RAMP[RAMP.length - 1][1]);
  }
  const rgb = a => `rgb(${a[0]},${a[1]},${a[2]})`;

  // ---- Default control state ---------------------------------------------
  function defaultControl() {
    const loads = {},
      coverage = {},
      valves = {};
    RACKS.forEach((r, i) => {
      loads[r.id] = r.row === 1 && r.gx === 2 ? 0.92 : 0.5 + i % 3 * 0.06; // B-03 hot
      coverage[r.id] = r.row === 1 && r.gx === 2 ? 0.55 : 0.8; // B-03 thin coverage → hotspot
      valves[r.id] = 1.0; // per-branch balancing valve 0..1
    });
    return {
      loads,
      // 0..1 fraction of RACK_NOMINAL_W
      coverage,
      // liquid_coverage target 0..1
      valves,
      // per-branch valve opening 0..1 (valve_id ≈ rack branch)
      pump: 0.8,
      // rpm_fraction 0..1
      cracSetpoint: 22.0,
      // °C  air supply
      cduSupply: 18.0 // °C  coolant supply
    };
  }

  // ---- Safety limits (from hybrid_dc_demo.json) ---------------------------
  const LIMITS = {
    server_air_inlet_max_c: 32.0,
    cold_plate_max_c: 65.0,
    coolant_supply_max_c: 35.0,
    coolant_return_max_c: 45.0
  };

  // ---- Steady-state solve for a given control -----------------------------
  function solve(control) {
    const rackOut = {};
    let IT = 0,
      Qliq = 0,
      Qair = 0,
      mdotTotal = 0,
      retNumer = 0;

    // flow split: per-branch valve modulates that branch; pump sets total head→flow
    const baseFlowPerRack = 0.8; // kg/s at full pump+valve (≈30 kW at 10 K ΔT)
    let valveSum = 0;
    RACKS.forEach(r => {
      const P = (control.loads[r.id] ?? 0.5) * RACK_NOMINAL_W;
      const vOpen = control.valves ? control.valves[r.id] ?? 1 : 1;
      valveSum += vOpen;
      const mdot = Math.max(0.02, baseFlowPerRack * control.pump * vOpen);
      // cold-plate heat-removal capacity (lumped): what the loop CAN carry
      const tempHead = Math.max(0, LIMITS.cold_plate_max_c - control.cduSupply);
      const capacity = mdot * CP * tempHead * 0.45; // W — binds only when flow is starved
      const qTarget = P * (control.coverage[r.id] ?? 0.8);
      const qLiq = Math.min(qTarget, capacity);
      const qAir = P - qLiq;
      const tReturn = control.cduSupply + (mdot > 0 ? qLiq / (mdot * CP) : 0);
      const tPlate = tReturn + qLiq * PLATE_R_TH;
      rackOut[r.id] = {
        P,
        mdot,
        qLiq,
        qAir,
        tReturn,
        tPlate,
        valve: vOpen,
        coverageActual: P > 0 ? qLiq / P : 0,
        capacity,
        qTarget
      };
      IT += P;
      Qliq += qLiq;
      Qair += qAir;
      mdotTotal += mdot;
      retNumer += tReturn * mdot;
    });
    const cduReturn = mdotTotal > 0 ? retNumer / mdotTotal : control.cduSupply;
    const cduDeltaT = cduReturn - control.cduSupply;

    // air field per rack inlet: CRAC supply + own residual + neighbor coupling
    const airInlet = {};
    let airMax = -Infinity,
      plateMax = -Infinity;
    RACKS.forEach(r => {
      let rise = rackOut[r.id].qAir / 1600; // own contribution
      RACKS.forEach(o => {
        if (o.id === r.id) return;
        const d = Math.hypot(r.gx - o.gx, (r.row - o.row) * 1.6);
        rise += rackOut[o.id].qAir / 1600 * Math.exp(-d * 0.9) * 0.35;
      });
      const t = control.cracSetpoint + rise;
      airInlet[r.id] = t;
      airMax = Math.max(airMax, t);
      plateMax = Math.max(plateMax, rackOut[r.id].tPlate);
    });

    // power & PUE (full COP model — see PLAN.md "Full PUE")
    const COP_air = 3.5,
      COP_cdu = 6.0;
    const valveAvg = valveSum / RACKS.length;
    const pumpPower = 1500 * Math.pow(control.pump, 3) * Math.max(0.15, valveAvg);
    const cracFan = 3000 * (0.5 + 0.5 * Math.min(1, Qair / 120000));
    const rejection = Qair / COP_air + Qliq / COP_cdu;
    const PUE = (IT + pumpPower + cracFan + rejection) / Math.max(1, IT);
    const WUE = 0.8 + cduDeltaT * 0.012;
    const coolingMargin = Math.min(LIMITS.cold_plate_max_c - plateMax, LIMITS.server_air_inlet_max_c - airMax);
    const pumpEff = pumpPower > 0 ? Qliq / pumpPower : 0;

    // alarms
    const alarms = [];
    RACKS.forEach(r => {
      if (rackOut[r.id].tPlate > LIMITS.cold_plate_max_c) alarms.push({
        sev: "error",
        code: "PLATE_OVERTEMP",
        rack: r.id,
        msg: `${r.id} cold plate ${rackOut[r.id].tPlate.toFixed(1)}°C > ${LIMITS.cold_plate_max_c}°C`
      });
      if (airInlet[r.id] > LIMITS.server_air_inlet_max_c) alarms.push({
        sev: "error",
        code: "AIR_INLET_HIGH",
        rack: r.id,
        msg: `${r.id} air inlet ${airInlet[r.id].toFixed(1)}°C > ${LIMITS.server_air_inlet_max_c}°C`
      });
    });
    if (cduReturn > LIMITS.coolant_return_max_c) alarms.push({
      sev: "warn",
      code: "CDU_RETURN_HIGH",
      msg: `CDU return ${cduReturn.toFixed(1)}°C approaching limit`
    });
    if (coolingMargin < 4 && alarms.length === 0) alarms.push({
      sev: "warn",
      code: "MARGIN_LOW",
      msg: `Cooling margin ${coolingMargin.toFixed(1)} K — thinning`
    });
    return {
      rackOut,
      airInlet,
      airMax,
      plateMax,
      metrics: {
        pue: PUE,
        wue: WUE,
        itPower: IT,
        pumpPower,
        cracFan,
        liquidFraction: Qliq / Math.max(1, IT),
        airResidualFraction: Qair / Math.max(1, IT),
        coolingMargin,
        pumpEff,
        cduDeltaT,
        cduSupply: control.cduSupply,
        cduReturn,
        qLiquid: Qliq,
        qAir: Qair,
        plateMax,
        airMax,
        tMinAir: control.cracSetpoint,
        tMaxAir: airMax
      },
      alarms
    };
  }

  // ---- Air point cloud (static positions; colored each frame) -------------
  // iso world coords; generated once.
  function makePoints(n) {
    const pts = [];
    let s = 7;
    const rnd = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    for (let i = 0; i < n; i++) {
      const gx = rnd() * 3.2 - 0.1;
      const gy = rnd() * 1.7 - 0.1; // across the two rows
      const gz = rnd() * 1.0; // height 0..1
      pts.push({
        gx,
        gy,
        gz
      });
    }
    return pts;
  }

  // sample air temp at an arbitrary world point given a solved state
  function sampleAir(state, control, gx, gy, gz) {
    let rise = 0;
    RACKS.forEach(r => {
      const rgx = r.gx,
        rgy = r.row * 1.3 + 0.15;
      const d = Math.hypot(gx - rgx, gy - rgy);
      rise += state.rackOut[r.id].qAir / 1600 * Math.exp(-d * 1.1) * (1.0 - gz * 0.35);
    });
    return control.cracSetpoint + rise;
  }
  window.HybridSim = {
    RACKS,
    LIMITS,
    CP,
    defaultControl,
    solve,
    tempColor,
    makePoints,
    sampleAir,
    rackNominalW: RACK_NOMINAL_W
  };
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/digital-twin-sandbox/sim.js", error: String((e && e.message) || e) }); }

// ui_kits/hybrid-cooling/app.jsx
try { (() => {
/* Hybrid Cooling Early Warning — interactive app composition.
 * Ops (live ingestion) and Alert (hotspot watch) views. "Inject Spike" arms the
 * early-warning state, lighting the alert tab + ribbon. Cosmetic recreation. */

const D = window.HCData;
const {
  Button,
  Badge
} = window.RedDotAIDesignSystem_436b3f;
const {
  HCStreamChart,
  HCTopBar,
  HCStatusStrip,
  HCEventStream,
  HCPanel
} = window;

/* ---------- Ops view ----------------------------------------------------- */
function OpsView() {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 340px",
      gap: 12,
      padding: 12,
      height: "100%",
      minHeight: 0,
      boxSizing: "border-box"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 12,
      minWidth: 0,
      minHeight: 0
    }
  }, /*#__PURE__*/React.createElement(HCStatusStrip, {
    kpis: D.kpis
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gridTemplateRows: "1fr 1fr",
      gap: 12,
      flex: 1,
      minHeight: 0
    }
  }, /*#__PURE__*/React.createElement(HCStreamChart, {
    title: "Rack inlet temperature \u2014 air side",
    unit: "\xB0C",
    series: [{
      label: "Row A avg",
      color: "var(--viz-air)",
      points: D.inletAir
    }, {
      label: "Row B avg",
      color: "var(--viz-liquid)",
      points: D.inletAirB
    }, {
      label: "CRAH supply",
      color: "var(--viz-cool)",
      dashed: true,
      points: D.crahSupply
    }],
    refLine: {
      y: 27,
      color: "var(--viz-warn)"
    }
  }), /*#__PURE__*/React.createElement(HCStreamChart, {
    title: "Coolant supply / return \u2014 liquid side",
    unit: "\xB0C",
    series: [{
      label: "CDU-1 supply",
      color: "var(--viz-air)",
      points: D.cdu1Supply
    }, {
      label: "CDU-2 return",
      color: "var(--viz-hot)",
      points: D.cdu2Return
    }]
  }), /*#__PURE__*/React.createElement(HCStreamChart, {
    title: "Facility & IT load",
    unit: "kW",
    series: [{
      label: "IT load",
      color: "var(--viz-liquid)",
      points: D.itLoad
    }, {
      label: "Facility total",
      color: "var(--viz-air)",
      points: D.facility
    }]
  }), /*#__PURE__*/React.createElement(HCStreamChart, {
    title: "GPU junction temperature \u2014 top racks",
    unit: "\xB0C",
    series: [{
      label: "B-07 Tj",
      color: "var(--viz-crit)",
      points: D.cdu2Return.map(v => v + 36)
    }, {
      label: "Hall avg Tj",
      color: "var(--viz-cool)",
      dashed: true,
      points: D.inletAir.map(v => v + 48)
    }],
    refLine: {
      y: 83,
      color: "var(--viz-crit)"
    }
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: 0
    }
  }, /*#__PURE__*/React.createElement(HCEventStream, {
    events: D.events
  })));
}

/* ---------- Alert view --------------------------------------------------- */
function rackColor(tj) {
  if (tj > 82) return "var(--viz-crit)";
  if (tj > 76) return "var(--viz-warn)";
  if (tj > 68) return "var(--viz-cool)";
  return "var(--viz-liquid)";
}
function RackHall() {
  const racks = [];
  for (let i = 0; i < 12; i++) {
    const id = `B-${String(i + 1).padStart(2, "0")}`;
    const hot = id === "B-07";
    const tj = hot ? 84 : 58 + i * 37 % 22;
    racks.push({
      id,
      tj,
      hot
    });
  }
  return /*#__PURE__*/React.createElement(HCPanel, {
    title: "2D \xB7 Rack elevation \u2014 B row",
    right: /*#__PURE__*/React.createElement(Badge, {
      tone: "error",
      size: "sm"
    }, "B-07 hotspot"),
    style: {
      flex: "1 1 60%"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 10,
      padding: 16,
      height: "100%",
      boxSizing: "border-box",
      alignItems: "flex-end"
    }
  }, racks.map(r => /*#__PURE__*/React.createElement("div", {
    key: r.id,
    style: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: "100%",
      height: 150,
      borderRadius: 4,
      display: "flex",
      flexDirection: "column",
      gap: 2,
      padding: 3,
      boxSizing: "border-box",
      background: "var(--surface-sunken)",
      border: r.hot ? "1.5px solid var(--viz-crit)" : "1px solid var(--border)",
      boxShadow: r.hot ? "0 0 0 0 rgba(220,38,38,0.5)" : "none",
      animation: r.hot ? "hcPulse 1.6s ease-out infinite" : "none"
    }
  }, Array.from({
    length: 8
  }).map((_, u) => {
    const utj = r.tj - 6 + u * 1.6 + (u === 5 && r.hot ? 8 : 0);
    return /*#__PURE__*/React.createElement("div", {
      key: u,
      style: {
        flex: 1,
        borderRadius: 2,
        background: rackColor(utj),
        opacity: 0.85
      }
    });
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: 9.5,
      color: r.hot ? "var(--viz-crit)" : "var(--text-tertiary)"
    }
  }, r.id)))));
}
function AlertView() {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 12,
      padding: 12,
      height: "100%",
      minHeight: 0,
      boxSizing: "border-box"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 14,
      padding: "12px 16px",
      flex: "0 0 auto",
      background: "var(--error-soft)",
      border: "1px solid var(--error)",
      borderRadius: "var(--radius-lg)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 8,
      height: 8,
      borderRadius: 999,
      background: "var(--error)",
      animation: "hcBlink 1.2s ease-in-out infinite",
      flex: "0 0 auto"
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: 13.5,
      fontWeight: 700,
      color: "var(--text)"
    }
  }, "Early warning \xB7 Rack B-07 GPU Tj projected to exceed 83\xB0C in ", /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)"
    }
  }, "T+5min")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: 12,
      color: "var(--text-secondary)",
      marginTop: 2
    }
  }, "Driver: CDU-2 \u0394T drift + B-train load spike. Confidence 0.91.")), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm"
  }, "Explain"), /*#__PURE__*/React.createElement(Button, {
    variant: "danger",
    size: "sm"
  }, "Apply actions")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 12,
      flex: 1,
      minHeight: 0
    }
  }, /*#__PURE__*/React.createElement(RackHall, null), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: "1 1 40%",
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement(HCStreamChart, {
    title: "Hotspot projection \u2014 B-07 Tj",
    unit: "\xB0C \xB7 now \u2192 T+5min",
    series: [{
      label: "Observed",
      color: "var(--viz-crit)",
      points: D.cdu2Return.map(v => v + 36)
    }, {
      label: "Projected",
      color: "var(--viz-warn)",
      dashed: true,
      points: D.cdu2Return.map((v, i) => v + 36 + Math.max(0, i - 30) * 0.6)
    }],
    refLine: {
      y: 83,
      color: "var(--viz-crit)"
    }
  }))));
}

/* ---------- Root --------------------------------------------------------- */
function App() {
  const [view, setView] = React.useState("ops");
  const [warned, setWarned] = React.useState(false);
  const [running, setRunning] = React.useState(true);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      height: "100vh",
      background: "var(--bg)"
    }
  }, /*#__PURE__*/React.createElement(HCTopBar, {
    view: view,
    onView: setView,
    warned: warned,
    running: running,
    onToggleRun: () => setRunning(r => !r),
    onSpike: () => {
      setWarned(true);
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minHeight: 0
    }
  }, view === "ops" ? /*#__PURE__*/React.createElement(OpsView, null) : /*#__PURE__*/React.createElement(AlertView, null)));
}
ReactDOM.createRoot(document.getElementById("root")).render(/*#__PURE__*/React.createElement(App, null));
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/hybrid-cooling/app.jsx", error: String((e && e.message) || e) }); }

// ui_kits/hybrid-cooling/kit-components.jsx
try { (() => {
/* Hybrid Cooling Early Warning — UI-kit screen pieces.
 * Recreates the product's dark ops dashboard using the Red Dot AI design-system
 * components (Badge, StatTile, Tabs, Button) + a lightweight SVG StreamChart.
 * Cosmetic recreation — not the live engine. */

const {
  Badge,
  StatTile,
  Tabs,
  Button
} = window.RedDotAIDesignSystem_436b3f;

/* ---------- Panel shell -------------------------------------------------- */
function Panel({
  title,
  right,
  children,
  style
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      minHeight: 0,
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-lg)",
      boxShadow: "var(--shadow-panel)",
      overflow: "hidden",
      ...style
    }
  }, title && /*#__PURE__*/React.createElement("div", {
    style: {
      height: 36,
      padding: "0 12px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      borderBottom: "1px solid var(--border)",
      flex: "0 0 auto"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: "0.6875rem",
      fontWeight: 600,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "var(--text-secondary)"
    }
  }, title), right), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minHeight: 0
    }
  }, children));
}

/* ---------- SVG line chart ---------------------------------------------- */
function StreamChart({
  title,
  unit,
  series,
  refLine
}) {
  const W = 320,
    H = 150,
    padL = 8,
    padR = 8,
    padT = 12,
    padB = 16;
  const all = series.flatMap(s => s.points);
  let min = Math.min(...all),
    max = Math.max(...all);
  if (refLine) {
    min = Math.min(min, refLine.y);
    max = Math.max(max, refLine.y);
  }
  const range = max - min || 1;
  const n = series[0].points.length;
  const x = i => padL + i / (n - 1) * (W - padL - padR);
  const y = v => padT + (1 - (v - min) / range) * (H - padT - padB);
  return /*#__PURE__*/React.createElement(Panel, {
    title: title,
    right: /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: "var(--font-mono)",
        fontSize: "0.625rem",
        color: "var(--text-tertiary)"
      }
    }, unit)
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "8px 10px 4px",
      height: "100%",
      boxSizing: "border-box"
    }
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: `0 0 ${W} ${H}`,
    preserveAspectRatio: "none",
    style: {
      width: "100%",
      height: "calc(100% - 22px)",
      display: "block"
    }
  }, [0.25, 0.5, 0.75].map(g => /*#__PURE__*/React.createElement("line", {
    key: g,
    x1: padL,
    x2: W - padR,
    y1: padT + g * (H - padT - padB),
    y2: padT + g * (H - padT - padB),
    stroke: "var(--divider)",
    strokeWidth: "0.5",
    opacity: "0.5"
  })), refLine && /*#__PURE__*/React.createElement("line", {
    x1: padL,
    x2: W - padR,
    y1: y(refLine.y),
    y2: y(refLine.y),
    stroke: refLine.color,
    strokeWidth: "1",
    strokeDasharray: "3 3",
    opacity: "0.8"
  }), series.map((s, si) => /*#__PURE__*/React.createElement("polyline", {
    key: si,
    fill: "none",
    stroke: s.color,
    strokeWidth: "1.6",
    strokeDasharray: s.dashed ? "4 3" : "none",
    strokeLinejoin: "round",
    points: s.points.map((v, i) => `${x(i)},${y(v)}`).join(" ")
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 12,
      flexWrap: "wrap",
      marginTop: 6
    }
  }, series.map((s, si) => /*#__PURE__*/React.createElement("span", {
    key: si,
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      fontFamily: "var(--font-sans)",
      fontSize: "0.625rem",
      color: "var(--text-secondary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 14,
      height: 2,
      background: s.color,
      borderRadius: 1
    }
  }), s.label)))));
}

/* ---------- Top bar ------------------------------------------------------ */
function TopBar({
  view,
  onView,
  warned,
  running,
  onToggleRun,
  onSpike
}) {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const clock = now.toLocaleTimeString("en-GB", {
    hour12: false
  });
  return /*#__PURE__*/React.createElement("header", {
    style: {
      height: 56,
      padding: "0 16px",
      display: "flex",
      alignItems: "center",
      gap: 24,
      borderBottom: "1px solid var(--border)",
      background: "var(--surface)",
      flex: "0 0 auto"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 16,
      flex: "0 0 auto"
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/logos/RedDotAI-Horizontal-Dark.svg",
    alt: "Red Dot AI",
    style: {
      height: 26
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      borderLeft: "1px solid var(--border)",
      paddingLeft: 16,
      lineHeight: 1.2
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: 13,
      fontWeight: 600,
      color: "var(--text)",
      whiteSpace: "nowrap"
    }
  }, "Hybrid Cooling Early Warning"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10.5,
      color: "var(--text-secondary)"
    }
  }, "Demo"))), /*#__PURE__*/React.createElement(Tabs, {
    value: view,
    onChange: onView,
    tabs: [{
      id: "ops",
      label: "Live Ingestion"
    }, {
      id: "alert",
      label: "Hotspot Watch",
      dot: warned,
      dotTone: "error"
    }]
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginLeft: "auto",
      display: "flex",
      alignItems: "center",
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 14,
      fontFamily: "var(--font-mono)",
      fontSize: 11,
      color: "var(--text-secondary)"
    }
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text-tertiary)"
    }
  }, "PUE "), /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text)"
    }
  }, "1.24")), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text-tertiary)"
    }
  }, "Tj "), /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text)"
    }
  }, "79.4\xB0C"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 6,
      height: 32,
      padding: "0 10px",
      borderRadius: "var(--radius-md)",
      border: "1px solid var(--border)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 6,
      height: 6,
      borderRadius: 999,
      background: "var(--success)"
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: 11,
      color: "var(--text)"
    }
  }, clock)), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    onClick: onToggleRun
  }, running ? "Pause" : "Start"), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "sm",
    onClick: onSpike
  }, "Inject Spike"), warned && view !== "alert" && /*#__PURE__*/React.createElement(Button, {
    variant: "danger",
    size: "sm",
    onClick: () => onView("alert")
  }, "View Hotspot \u2192")));
}

/* ---------- Status strip ------------------------------------------------- */
function StatusStrip({
  kpis
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-lg)",
      boxShadow: "var(--shadow-panel)",
      overflow: "hidden",
      flex: "0 0 auto"
    }
  }, kpis.map((k, i) => /*#__PURE__*/React.createElement("div", {
    key: k.label,
    style: {
      flex: 1,
      padding: "12px 16px",
      borderLeft: i ? "1px solid var(--border)" : "none"
    }
  }, /*#__PURE__*/React.createElement(StatTile, {
    label: k.label,
    value: k.value,
    unit: k.unit,
    deltaTone: k.tone,
    delta: k.tone === "warning" ? "▲" : undefined
  }))));
}

/* ---------- Event stream ------------------------------------------------- */
const CAT_TONE = {
  Telemetry: "neutral",
  System: "neutral",
  Threshold: "warning",
  Scenario: "primary",
  Prediction: "error",
  Recommendation: "brand"
};
const SEV_DOT = {
  info: "var(--text-tertiary)",
  warn: "var(--warning)",
  error: "var(--error)"
};
function EventStream({
  events
}) {
  return /*#__PURE__*/React.createElement(Panel, {
    title: "Telemetry Events",
    right: /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: "var(--font-mono)",
        fontSize: 10,
        color: "var(--text-tertiary)"
      }
    }, events.length, " buffered \xB7 live"),
    style: {
      height: "100%"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      overflowY: "auto",
      height: "100%"
    }
  }, events.slice().reverse().map((e, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "10px 12px",
      borderBottom: "1px solid var(--divider)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 6,
      height: 6,
      borderRadius: 999,
      background: SEV_DOT[e.sev],
      flex: "0 0 auto"
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 18,
      textAlign: "center",
      color: "var(--text-secondary)",
      fontSize: 14
    }
  }, e.icon), /*#__PURE__*/React.createElement(Badge, {
    tone: CAT_TONE[e.cat],
    dot: false,
    size: "sm"
  }, e.cat), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: 10,
      color: "var(--text-tertiary)",
      width: 40,
      flex: "0 0 auto"
    }
  }, "t+", e.t, "s"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-sans)",
      fontSize: 12.5,
      color: "var(--text)",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap"
    }
  }, e.title)))));
}
Object.assign(window, {
  HCPanel: Panel,
  HCStreamChart: StreamChart,
  HCTopBar: TopBar,
  HCStatusStrip: StatusStrip,
  HCEventStream: EventStream
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/hybrid-cooling/kit-components.jsx", error: String((e && e.message) || e) }); }

// ui_kits/hybrid-cooling/kit-data.js
try { (() => {
/* Hybrid Cooling Early Warning — synthetic telemetry for the UI-kit recreation.
 * Static, deterministic sample data so the kit renders a believable ops view
 * without the live simulation engine. */
(function () {
  function series(n, base, amp, drift, seed) {
    const out = [];
    let s = seed || 1;
    const rnd = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    for (let i = 0; i < n; i++) {
      out.push(base + Math.sin(i / 4 + seed) * amp + drift * i + (rnd() - 0.5) * amp * 0.5);
    }
    return out;
  }
  const N = 48;
  window.HCData = {
    N,
    inletAir: series(N, 24.5, 1.6, 0.01, 2),
    inletAirB: series(N, 25.2, 1.4, 0.015, 5),
    crahSupply: series(N, 18.5, 0.5, 0, 9),
    cdu1Supply: series(N, 31, 0.7, 0, 3),
    cdu2Return: series(N, 42, 1.1, 0.03, 7),
    itLoad: series(N, 820, 30, 0.4, 4),
    facility: series(N, 1010, 28, 0.45, 6),
    kpis: [{
      label: "IT load",
      value: "842",
      unit: "kW"
    }, {
      label: "PUE",
      value: "1.24"
    }, {
      label: "CDU-2 ΔT",
      value: "11.4",
      unit: "°C",
      tone: "warning"
    }, {
      label: "CRAH supply",
      value: "18.5",
      unit: "°C"
    }, {
      label: "Max Tj",
      value: "79.4",
      unit: "°C",
      tone: "warning"
    }, {
      label: "Ambient",
      value: "26",
      unit: "°C"
    }],
    events: [{
      icon: "◆",
      cat: "System",
      sev: "info",
      t: 0,
      title: "Telemetry stream established — 12 racks, 2 CDU, 4 CRAH"
    }, {
      icon: "▦",
      cat: "Telemetry",
      sev: "info",
      t: 14,
      title: "Rack B-07 inlet 25.9°C — within ASHRAE A1"
    }, {
      icon: "◈",
      cat: "Threshold",
      sev: "warn",
      t: 42,
      title: "CDU-2 ΔT crossed 11°C — secondary flow review"
    }, {
      icon: "❄",
      cat: "Scenario",
      sev: "info",
      t: 58,
      title: "Load spike injected on B-train cluster"
    }, {
      icon: "▣",
      cat: "Prediction",
      sev: "error",
      t: 71,
      title: "Rack B-07 GPU Tj projected > 83°C in T+5min"
    }, {
      icon: "✦",
      cat: "Recommendation",
      sev: "warn",
      t: 73,
      title: "Raise CDU-2 pump to 82% · stage CRAH-3"
    }]
  };
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/hybrid-cooling/kit-data.js", error: String((e && e.message) || e) }); }

__ds_ns.Button = __ds_scope.Button;

__ds_ns.Card = __ds_scope.Card;

__ds_ns.StatTile = __ds_scope.StatTile;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.Switch = __ds_scope.Switch;

__ds_ns.Tabs = __ds_scope.Tabs;

})();
