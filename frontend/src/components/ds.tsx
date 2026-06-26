// Red Dot AI design-system primitives — faithful TS/React ports of the bundle
// components used by the sandbox (Badge, Button, Switch).
import React from "react";

type Tone = "neutral" | "primary" | "success" | "warning" | "error" | "info" | "brand";

const BADGE_TONES: Record<Tone, { fg: string; soft: string; solidBg: string }> = {
  neutral: { fg: "var(--text-secondary)", soft: "var(--surface-sunken)", solidBg: "var(--text-secondary)" },
  primary: { fg: "var(--primary)", soft: "var(--primary-soft-12)", solidBg: "var(--primary)" },
  success: { fg: "var(--success-fg)", soft: "var(--success-soft)", solidBg: "var(--success)" },
  warning: { fg: "var(--warning-fg)", soft: "var(--warning-soft)", solidBg: "var(--warning)" },
  error: { fg: "var(--error-fg)", soft: "var(--error-soft)", solidBg: "var(--error)" },
  info: { fg: "var(--info-fg)", soft: "var(--info-soft)", solidBg: "var(--info)" },
  brand: { fg: "var(--red-dot)", soft: "var(--red-dot-soft)", solidBg: "var(--red-dot)" },
};

export function Badge({
  children,
  tone = "neutral",
  dot = true,
  solid = false,
  size = "md",
  style,
  ...rest
}: {
  children: React.ReactNode;
  tone?: Tone;
  dot?: boolean;
  solid?: boolean;
  size?: "sm" | "md";
  style?: React.CSSProperties;
} & React.HTMLAttributes<HTMLSpanElement>) {
  const t = BADGE_TONES[tone] || BADGE_TONES.neutral;
  const sm = size === "sm";
  return (
    <span
      style={{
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
        color: solid ? "#fff" : t.fg,
        background: solid ? t.solidBg : t.soft,
        whiteSpace: "nowrap",
        ...style,
      }}
      {...rest}
    >
      {dot && (
        <span
          style={{
            width: sm ? 5 : 6,
            height: sm ? 5 : 6,
            borderRadius: "var(--radius-full)",
            background: solid ? "rgba(255,255,255,0.9)" : t.solidBg,
            flex: "0 0 auto",
          }}
        />
      )}
      {children}
    </span>
  );
}

type Variant = "primary" | "secondary" | "ghost" | "danger";

const BTN_SIZES = {
  sm: { height: 32, padding: "0 12px", font: "0.8125rem", radius: "var(--radius-md)", gap: 6 },
  md: { height: 38, padding: "0 16px", font: "0.8125rem", radius: "var(--radius-lg)", gap: 8 },
  lg: { height: 46, padding: "0 22px", font: "0.9375rem", radius: "var(--radius-lg)", gap: 8 },
};

const BTN_PALETTE: Record<Variant, { bg: string; bgHover: string; bgActive: string; fg: string; border: string; weight: number }> = {
  primary: { bg: "var(--primary)", bgHover: "var(--primary-hover)", bgActive: "var(--primary-press)", fg: "var(--text-on-primary)", border: "transparent", weight: 700 },
  secondary: { bg: "var(--surface)", bgHover: "var(--surface-sunken)", bgActive: "var(--surface-sunken)", fg: "var(--text)", border: "var(--border)", weight: 600 },
  ghost: { bg: "transparent", bgHover: "var(--primary-soft)", bgActive: "var(--primary-soft-12)", fg: "var(--primary)", border: "transparent", weight: 600 },
  danger: { bg: "var(--red-dot)", bgHover: "var(--red-dot-hover)", bgActive: "var(--red-dot-press)", fg: "#fff", border: "transparent", weight: 700 },
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  disabled = false,
  onClick,
  iconLeft,
  iconRight,
  fullWidth = false,
  type = "button",
  style,
}: {
  children?: React.ReactNode;
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  onClick?: () => void;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  fullWidth?: boolean;
  type?: "button" | "submit";
  style?: React.CSSProperties;
}) {
  const [hover, setHover] = React.useState(false);
  const [active, setActive] = React.useState(false);
  const s = BTN_SIZES[size] || BTN_SIZES.md;
  const p = BTN_PALETTE[variant] || BTN_PALETTE.primary;
  const bg = disabled ? p.bg : active ? p.bgActive : hover ? p.bgHover : p.bg;
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => { setHover(false); setActive(false); }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      style={{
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
        ...style,
      }}
    >
      {iconLeft}
      {children}
      {iconRight}
    </button>
  );
}

export function Switch({
  checked,
  onChange,
  disabled = false,
  label,
}: {
  checked: boolean;
  onChange?: (v: boolean) => void;
  disabled?: boolean;
  label?: string;
}) {
  const toggle = () => { if (!disabled) onChange?.(!checked); };
  const track = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={toggle}
      style={{
        position: "relative",
        width: 38,
        height: 22,
        flex: "0 0 auto",
        borderRadius: "var(--radius-full)",
        border: "none",
        padding: 0,
        cursor: disabled ? "not-allowed" : "pointer",
        background: checked ? "var(--primary)" : "var(--border-strong)",
        opacity: disabled ? 0.5 : 1,
        transition: "background var(--duration-base) var(--ease-standard)",
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 3,
          left: checked ? 19 : 3,
          width: 16,
          height: 16,
          borderRadius: "var(--radius-full)",
          background: "#fff",
          boxShadow: "0 1px 2px rgba(2,3,4,0.35)",
          transition: "left var(--duration-base) var(--ease-out)",
        }}
      />
    </button>
  );
  if (!label) return track;
  return (
    <label style={{ display: "inline-flex", alignItems: "center", gap: 10, cursor: disabled ? "not-allowed" : "pointer" }}>
      {track}
      <span style={{ fontFamily: "var(--font-sans)", fontSize: "0.8125rem", color: "var(--text)" }}>{label}</span>
    </label>
  );
}
