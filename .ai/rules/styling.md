# Styling Rules

## Technology Stack

- **CSS Modules (`*.module.css`)** co-located inside `src/shared/ComponentName/` (or `src/pages/` when needed).
- **Radix UI Headless Primitives** + **`cmdk`** for accessible overlays, dialogs, tabs, tooltips, and the `⌘K` palette.
- **No Tailwind, SCSS, MUI, or styled-components**.

## Semantic Design Tokens & Dual Themes

- `src/tokens.css` is the **single source of truth** for both `[data-theme="dark"]` (Obsidian Cinema) and `[data-theme="light"]` (Archival Gallery).
- Never hardcode hex/rgba colors inside components or `.module.css` files — always use semantic tokens (`var(--bg-canvas)`, `var(--bg-surface)`, `var(--bg-glass)`, `var(--text-primary)`, `var(--accent)`, `var(--border-subtle)`, `var(--ambient-rgb)`).
- Never branch on theme state inside JSX to pick colors — switching `data-theme` on `<html>` automatically updates the entire interface.

## Typography

- Self-hosted via `@fontsource`:
  - `--font-display`: `'Instrument Serif', Georgia, serif`
  - `--font-sans`: `'Geist Sans', system-ui, sans-serif`
  - `--font-mono`: `'Geist Mono', ui-monospace, monospace` (use `font-variant-numeric: tabular-nums` on ratings, years, and runtimes).

## Animations & Motion

- Animate GPU-friendly properties (`transform`, `opacity`, `clip-path`, `filter`) — avoid animating layout properties (`width`, `height`, `top`, `left`).
- Always respect `@media (prefers-reduced-motion: reduce)` in CSS and `useReducedMotion()` in Framer Motion.
