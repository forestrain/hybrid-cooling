# Red Dot AI — Design System

A brand + product design system for **Red Dot AI** (Red Dot Analytics Pte. Ltd.), a
Singapore data-center intelligence company. Red Dot AI builds analytics and AI for
data-center energy efficiency and thermal management — PUE optimization, cooling
control, and early-warning systems for GPU/AI compute halls.

**Products represented**
- **DCWiz / DCverse** — the core product surfaces (dark UI).
- **Hybrid Cooling Early Warning** — a product POC: live thermal telemetry, GPU
  junction-temperature early warnings, and operator dashboards. Recreated here as a
  UI kit (`ui_kits/hybrid-cooling/`).
- **rda.ai** — the marketing site and brand collateral (light UI).

**One brand, two modes.** The same tokens resolve to a **light** theme (marketing,
rda.ai, decks, business cards, light-mode POCs) and a **dark** theme (DCWiz, DCverse,
product POCs — the product default). `:root` is light; add `class="dark"` or
`[data-theme="dark"]` to flip.

---

## Sources

Built from materials the user provided (store for reference; do not assume the reader
has access):

- **Codebase — Hybrid Cooling Early Warning** (React 19 + TS + Vite + Tailwind +
  Zustand + Recharts + Three.js). The product POC; source of the dark product surface,
  the telemetry color palette, and the ops/alert dashboard recreated in the UI kit.
  Brand tokens live in `app/src/index.css`; logos in `app/public/logos/`.
- **Wordmark Exploration for Red Dot AI** (static export of the 2026 brand identity
  microsite, "Design System" tab). The canonical source for the dual-mode token system,
  the indigo primary, semantic colors, and the four logo lockups.
- Brand library + guidelines referenced from the exploration (SharePoint, internal):
  `RDA Branding - 2026 / RedDotAI-BrandAssets` and `RedDotAI-Brand-Guidelines.pdf`.

> **Tension noted:** the 2026 identity uses **indigo** (`#283593` / `#A9B3FF`) as the
> primary action color, while the shipped Hybrid Cooling POC uses the **Red Dot red**
> (`#d42128`) as its accent on slate surfaces. This system treats the 2026 identity as
> source of truth (indigo primary), keeps the **Red Dot** as the signature mark + the
> `danger` action color, and preserves the product's multi-hue **telemetry palette**
> as a documented data-viz extension. If the brand has since unified on one, tell us
> and we'll collapse it.

---

## Content fundamentals

How Red Dot AI writes.

- **Voice:** precise, technical, calm. Engineering-credible, never hypey. It reads like
  it was written by the operators who use the product. Example product line:
  *"Rack B-07 GPU Tj projected to exceed 83°C in T+5min."*
- **Person:** mostly impersonal/system voice in product ("Telemetry stream established",
  "Load spike injected"). Marketing uses a light **you** ("Two ways to take the brand
  with you", "Pick the lane that fits") — direct, helpful, second person.
- **Casing:** **Sentence case** everywhere — headings, buttons, labels. The only
  uppercase is the tracked **eyebrow** label ("00 · LIVE PREVIEW", "ENERGY OVERVIEW").
- **Numbers & units:** always specific and unit-bearing — `1.24` PUE, `842 kW`, `79.4°C`,
  `T+5min`, `1,240 pts/s`, `lag 38ms`. Render them in mono. Deltas carry an arrow:
  `↓ 6.8%`. This numeric density is core to the brand's credibility.
- **Eyebrow pattern:** sections are introduced by a numbered, middot-separated, uppercase
  label: `00 · Live preview`, `01 · Surface tokens`.
- **Tone of status:** the product names states plainly — **Optimal / Review / Alert**,
  **Now / T+5min**, **Live Ingestion / Hotspot Watch**. Verbs are operational:
  *inject, stage, acknowledge, raise, project.*
- **Emoji:** none. Not used in product or marketing. Status is carried by color + dot +
  word, never emoji.
- **Vibe:** "cooling intelligence for every watt" — infrastructure-grade software that is
  modern and legible, not enterprise-drab. Confident, quantitative, understated.

---

## Visual foundations

- **Color:** A neutral slate/near-black + white system with **indigo** as the single
  primary, the **Red Dot red** as signature/critical, and four shared semantic hues
  (success/warning/error/info). Product telemetry adds a 6-hue data-viz palette
  (air/liquid/cool/warn/crit/hot). Color is used sparingly — surfaces are neutral; hue
  appears as small accents, status pills, and chart series.
- **Type:** **Sora** for display/headlines (the wordmark voice, tight `-0.02em`
  tracking), **Plus Jakarta Sans** as the UI workhorse (headings, body, metrics), and
  **JetBrains Mono** for every number/timestamp/readout (tabular figures so columns
  align). Headlines are bold and tight; body is `0.875rem` at `1.65` line-height.
- **Spacing:** 4px base grid. Generous section rhythm (`56px`) in marketing; tight,
  data-dense `12px` gutters in product dashboards.
- **Backgrounds:** flat. No gradients, no photography in UI, no textures or patterns.
  Marketing page bg `#f8f9fa`; product page bg near-black `#020304`. Surfaces are solid
  white / `#111827` cards.
- **Borders:** hairline `1px`. Light mode `#e5e7eb` (dividers `#f2f4f7`); dark mode
  `#2a2a2d` (dividers `#4d4d55`). Borders do most of the separation work.
- **Corners:** soft but not playful — controls `8–12px`, cards/panels `16px`, nested
  feature cards `20px`, pills/dots fully round.
- **Shadows:** restrained. Marketing leans on borders (often no shadow). Product panels
  use one canonical soft elevation: `0 1px 0 rgba(255,255,255,.04) inset, 0 6px 18px
  rgba(15,23,42,.08)`. Overlays/drawers get a deep `rgba(2,3,4,.45)` shadow + backdrop.
- **Cards:** solid surface + hairline border + (product) one soft shadow; `16px` radius;
  optional indigo eyebrow → title header. No colored left-border accents.
- **Animation:** subtle and functional. `200ms` standard ease for hover/press; alert
  states use a slow `pulseRing` (expanding red ring, 1.6s) and a blinking status dot.
  No bouncy or decorative motion. Respect `prefers-reduced-motion`.
- **Hover:** primary darkens (`#283593 → #20296f`); secondary fills to the sunken token;
  ghost gets an indigo soft wash; tabs/links shift muted → full text color.
- **Press:** a 0.5px nudge down + a darker shade. No scale-up.
- **Transparency / blur:** used only for overlay backdrops (`rgba(0,0,0,.55)` +
  `backdrop-blur(1px)`) behind expanded panels — not as a decorative material.
- **Imagery:** the brand is essentially image-free in UI; identity is carried by the
  logo, the Red Dot, type, and data. When imagery appears (marketing), keep it cool and
  restrained.

---

## Iconography

- The product leans on **typographic / Unicode glyphs** for equipment in dense lists —
  `▦` rack, `◈` CDU, `▣` cold-plate, `⌬` manifold, `◌` leak-sensor, `✦` CRAH, `⏚` PDU,
  `❄` chiller, `◆` system. These are authentic to the POC and reused in the UI kit's
  event stream. Status is shown with colored dots, not icons.
- There is **no proprietary brand icon font.** `assets/icons/icons.svg` (copied from the
  product) is a small set of social/utility symbols from a site template — **not** part
  of the RDA brand language; avoid relying on it.
- **No emoji.** Unicode arrows (`↓ ↑ → ▲`) are used for deltas and direction.
- **Recommendation for new UI:** use a clean, thin-stroke line-icon set
  (Lucide / Heroicons via CDN) at ~1.5px stroke to match the product's minimal feel.
  **Flagged substitution** — there is no official RDA icon set in the provided
  materials; confirm a preferred library and we'll standardize on it.
- **Logos:** four lockups in `assets/logos/` — horizontal + stacked, each in light and
  dark. The mark is the **Red Dot** (`#d42128`); never recolor it. Keep ≥ one
  red-dot-diameter of clear space.

---

## Index — what's in this system

**Foundations**
- `styles.css` — the single entry point consumers link. `@import` list only.
- `tokens/fonts.css` — Sora, Plus Jakarta Sans, JetBrains Mono (Google Fonts).
- `tokens/colors.css` — surfaces, text, primary (indigo), Red Dot, semantic, telemetry;
  light `:root` + `.dark` scope.
- `tokens/typography.css` — families, weights, full type scale.
- `tokens/spacing.css` — spacing, radius, shadow, motion tokens.
- `tokens/base.css` — body defaults + `.rda-*` helper classes.

**Components** (`window.RedDotAIDesignSystem_436b3f.*`)
- `components/buttons/Button` — primary/secondary/ghost/danger, 3 sizes.
- `components/feedback/Badge` — status pills (Optimal/Review/Alert vocabulary).
- `components/forms/Input`, `components/forms/Switch`.
- `components/data/Card`, `components/data/StatTile` (KPI readout).
- `components/navigation/Tabs` — segmented nav.

**UI kits**
- `ui_kits/digital-twin-sandbox/` — **the Hybrid Cooling Digital Twin Sandbox**: the full
  3-panel real-time product from `PLAN-0864e805.md`, with a live weak-coupling simulation
  and a phase navigator (Phases 1→6). The primary product prototype + interaction design.
- `ui_kits/hybrid-cooling/` — an earlier ops + hotspot-watch dashboard recreation (dark).
  See each kit's `README.md`.

**Specimen cards** — `guidelines/*.html`, one per concept, shown in the Design System
tab (Colors, Type, Spacing, Brand).

**Skill** — `SKILL.md` makes this folder usable as an Agent Skill in Claude Code.
