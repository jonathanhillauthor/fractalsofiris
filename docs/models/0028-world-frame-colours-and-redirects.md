# 0028: World frames with planet icons, contrast-aware world colours, picker and redirects

**Status:** Accepted
**Date:** 2026-12-08

## Context

Work order 5 gives each world a colour Jonathan chose to match the outer ring of its planet icon. Six are pale (Tashade, Chingiide, Beshieth, Thangaz, Zahnod, Shgoyar) and three are deep (Iris, Voepoeph, Thoethue). The order asks that the frame and icon match, that pale borders stay visible on the light theme (with an outline rather than a changed colour), and that text on a world colour is black or white by contrast. The `WorldFrame` badge was a round badge with a line icon; the admin used a plain `<select>`; world addresses change from `world-N` to the real names.

## Decision

**Frame (`components/world/WorldFrame.tsx`)**
- The badge is the planet icon itself through `WorldSymbol`: no circle, no background, centred on the top edge. A strip in the card's colour breaks both top lines behind it, slightly wider than the oval. Default height 48 px on cards (bold files); the story page header uses 72 px (detailed files). The frame's top margin and padding follow the height.
- The outer line and corner diamonds use the **exact** world colour (`border-world`), so they match the icon's ring. The inner line stays in `world-ink`.
- Pale colours get a 1 px outline (`ring`/`inset-ring` in `world-edge`) on both sides of the outer line. It is transparent for every other colour.

**Colour tokens (`app/globals.css`, limits from `lib/theme/scheme.ts`)**
- The limits are **computed from the theme's real surface colours** (`worldColorVars`, using `lib/worlds/contrast.ts`) and written as CSS variables per theme. Light: ink lightness ≤ 44, outline above 55. Dark: ink lightness ≥ 60, outline below 48.
- `world-ink` (bookmark ribbon, progress bars, star, inner frame line, world bar's current border) was a 72 % mix of the colour with the text colour. It's now the colour with its CIE lightness **clamped** to reach 4.5:1 on every surface. Mid-range colours are unchanged, and pale ones get darker in the light theme (Chingiide's yellow becomes olive).
- `world-edge` is `world-ink` with alpha 0.7 when the exact colour is under 3:1 on a surface, and 0 otherwise. Light theme: Zeiilesh, Tashade, Chingiide, Beshieth, Thangaz, Zahnod and Shgoyar get the outline. Dark theme: Iris, Voepoeph and Thoethue.
- `on-world` (black or white text on the exact colour) switches at L\* 49.4, where black and white have equal WCAG contrast, instead of 62. The old value put white on Ngruevm orange (3.9:1) and Wrul green (4.4:1); now every world gets at least 4.8:1. Today this is only used by the old line icons' circles; nothing else draws text on a world colour (the world bar's selected state uses the theme's secondary container).
- Tests (`lib/worlds/worlds.test.ts`) check all of this for the 12 colours in both themes.

**Admin picker (`app/admin/worlds/symbol-picker.tsx`)**
- A native `<select>` can't show images, so the symbol field is a large preview plus a "Change symbol" disclosure with every option as a radio button showing its picture, planet icons first, then the simple icons. Radio buttons give keyboard support (arrow keys) and form submission for free.

**Other places**
- World bar 44 px (bold), world page header 96 px (detailed), storyline page header 72 px (detailed, new, with the world name above the title), admin worlds list 56 px, admin storylines 40 px, admin stories 32 px. When the world's name is right next to the symbol, alt is `""`.
- The Fractals Map placeholder draws no symbols, so its sample planets are unchanged; its type's comment now points to the new registry.

**Redirects**
- `next.config.ts` `redirects()` sends `/library/world-N/:rest*` to `/library/<slug>/:rest*` (308 permanent) for N = 1–12, generated from `lib/worlds/defaults.ts`. Query strings are kept.

## Alternatives considered

- **Keep `world-ink` (colour mix) for the frame:** the frame wouldn't match the icon ring, which the order asks for.
- **Change pale colours to darker ones:** ruled out by the order.
- **A custom listbox for the picker:** more code and keyboard handling to get right; radios inside a disclosure work without extra script.
- **Redirects in `proxy.ts`:** the redirects are fixed, so `next.config.ts` is simpler and runs before the proxy and the file system.

## Consequences

- **Order of setup matters.** The redirects send `world-1` to `iris`, so the SQL must be run on the hosted database **before** this branch goes live. Run the other way round, old links would land on "not found" until the SQL is run. Running the SQL first is safe with the old code, which reads names and addresses from the database.
- If Jonathan later renames a world's address on /admin, the `world-N` redirect still points to the original real slug.
- Any future colour is handled automatically: the outline and ink limits come from its lightness.
