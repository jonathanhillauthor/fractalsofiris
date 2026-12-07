# 0009. Material 3 built as Tailwind plus M3 tokens, with our own components

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

Decision 0004 chose Material 3 but left the implementation library open. Work order 3 settled it: Tailwind plus M3 design tokens and a small set of our own components, with no further research. This record writes down how that works and the small choices made along the way.

## Decision

- **Colours.** `@material/material-color-utilities` turns three source colours, kept in `lib/theme/source-colors.ts` (primary `#4B2E83` dark purple, secondary `#1F5C45` dark green, neutral `#2F2F36` dark grey), into the full M3 light and dark schemes (the standard "tonal spot" style). The root layout injects them as CSS variables (`--md-sys-color-primary`, ...) when the site is built, and `app/globals.css` maps them to Tailwind colours (`bg-primary`, `text-on-surface`, `bg-surface-container-high`, ...).
  - One deliberate change from standard M3: in light mode, primary and secondary use tone 30 instead of tone 40, so they stay the requested *dark* purple and green (white text on them only gets more readable).
  - Tertiary isn't specified, so it's a muted rose derived from the purple's hue.
  - The library is pinned at **0.3.0**: version 0.4.0 has a broken internal import that fails outside a bundler.
- **No hard-coded colours.** Tailwind's built-in palette (zinc, red, ...) is switched off in `globals.css`, so only theme colours exist as classes. Colours that are data, such as each world's colour from the database, are passed in as a CSS variable (`--world`) and used as `text-world`, `border-world`, etc.
- **Light and dark.** An inline script in `<head>` sets `data-theme="light"|"dark"` on `<html>` before the first paint, from the saved choice in `localStorage` (key `theme`) or the system setting. A media-query fallback covers visitors without JavaScript. The header toggle cycles System → Light → Dark. localStorage rather than a cookie, because a cookie would have to be read on the server in the root layout, which would make every page wait on the request (see the Next.js "preventing flash" guide).
- **Type.** M3 type scale as Tailwind utilities (`type-display-large` ... `type-label-small`). Fonts through `next/font`: **Literata** (a serif designed for long-form reading) for story text, display and headline styles; **Roboto** (Material's own typeface) for interface text.
- **Shape and elevation.** M3 corner radii as `rounded-xs` (4px), `sm` (8), `md` (12), `lg` (16), `xl` (28), `full`, and the five M3 shadow levels as `shadow-e1` ... `shadow-e5`. Hover, focus and press feedback is the M3 "state layer" (`state-layer` utility).
- **Components** live in `components/ui/`: buttons (filled, tonal, outlined, text, elevated, danger, icon), text field (and textarea), select, checkbox, card, dialog, top app bar, navigation drawer, snackbar, avatar, menu, badge, theme toggle. Dialogs and the drawer use the browser's native `<dialog>`, which provides focus trapping and Escape-to-close; the checkbox and select are native controls styled with the theme.
- **Icons:** `lucide-react` (well maintained, tree-shaken, and the world symbols in the work order are lucide names).

## Alternatives considered

- **Material Web (`@material/web`) components:** official, but web components render in the browser only, fit poorly with Server Components and Tailwind, and the project is in maintenance mode.
- **MUI:** mature, but brings its own styling system alongside Tailwind and a large client bundle.
- **Floating-label text fields:** closer to the M3 spec, but more fragile and harder to read; labels sit above the field instead.

## Consequences

- To change the site's colours, edit three hex values in `lib/theme/source-colors.ts`; everything else follows.
- We own the components, so they're small and fit Server Components, but we also maintain them, and they cover only what the site needs.
- Supersedes nothing. It completes [0004](0004-material-3-design-system.md), which stays accepted.
