# 0025. Fractals Map: a placeholder with a fixed mount point, no database tables yet

- **Status:** Accepted
- **Date:** 2026-12-08

## Context

Work order 4 adds a Fractals Map page for a future orbital visualiser of the fictional Fractals of Iris planets. For now it's a placeholder, built so the real code can drop in without layout changes.

## Decision

- **Route `/map`**, titled "Fractals Map", open to everyone, linked in the header nav (after My Library), the drawer, and a teaser card on Home ("Explore the Fractals Map: coming soon").
- **Layout:**
  - The heading and description (from `content/map.ts`, placeholder marked).
  - A full-width stage: 16:9 from 640px, 3:4 on phones, at least 60% of the screen height.
  - Below it, a disabled Time slider with placeholder start and end labels and a "Coming soon" note.
- **Night-sky colours from the theme:** the stage gets a new `.theme-dark` class, which applies the generated dark M3 scheme to one element in either theme. So `bg-surface-container-lowest` is near-black on the stage in light mode too, with no hard-coded colours. The class comes from `buildThemeCss()` next to the existing light and dark rules.
- **Placeholder picture:** a centre glow, one faint orbit per sample planet and a dot at each planet's starting angle, drawn with CSS only. Sizes are in container units, so the orbits stay round at any stage shape. It doesn't animate (no motion concerns). It's hidden from screen readers; the stage itself is announced as "Fractals Map: Coming soon".
- **Slider:** a native `<input type="range">` with an M3 look (`m3-slider` in `app/globals.css`). It's labelled "Time" and disabled, and its description says what's coming. Being native, it will work with the keyboard once switched on.
- **Mount point:** `components/map/FractalsMapMount.tsx` (Client Component) renders `<div id="fractals-map-root">` and the slider, and owns the `time` state. A single constant, `FractalsMap`, is `null` today. Replacing it with `dynamic(() => import("./FractalsMap"), { ssr: false })` switches the visualiser on and enables the slider.
- **Props:** `lib/map/types.ts` defines `MapPlanet` (id, name, colour, symbol, optional `worldId`, `orbitRadius`, `periodDays`, `phaseDeg`, optional `parentId`) and `FractalsMapProps` (`planets`, `time`, `onTimeChange`, `onSelectPlanet?`).
- **Data:** four made-up planets in `lib/map/sample-planets.ts`, clearly marked placeholder. **No database tables for planets yet:** the visualiser isn't designed, so the data it needs (more orbit parameters, epochs, descriptions, art) isn't known. A table now would likely need reshaping, and the order only allows additive migrations, so a wrong first guess would stay around for good.
- **Guide:** `docs/fractals-map-integration.md` explains, in plain language, how to plug the real map in.

## Alternatives considered

- **A `planets` table now:** lets the admin edit planets sooner, but locks in a shape before the design exists.
- **A hard-coded dark background colour:** simpler, but against the "M3 tokens only" rule and wouldn't follow theme changes.
- **Drawing the placeholder with SVG or canvas:** more code for a temporary picture.

## Consequences

- When the visualiser exists, the page layout, nav and Home teaser don't change. Only the mount's one constant and the sample data do.
- `.theme-dark` is available for any other element that should always look dark.
