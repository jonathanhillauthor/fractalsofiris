# Plugging the real Fractals Map in

> **Update 2026-12-09: the map is switched on.** `components/map/FractalsMap.tsx` shows the separate fractal-orbital site (<https://fractal-orbital.vercel.app>, repo `jonathanhillauthor/fractal-orbital`) in an iframe with `?embed=1`. The page's own Time slider was removed because the orbital has its own play button and time bar. Options for the address (start world, year, tilt) and how the site could talk to the map later are in that repo's `docs/embedding.md`. The guide below describes how the slot was built.

The Fractals Map page (`/map`) is finished except for the map itself. Today the dark "stage" shows faint placeholder orbits and "Coming soon", and the Time slider under it is switched off. This guide is for whoever writes the orbital visualiser (the moving picture of the fictional Fractals of Iris planets). It explains where the code goes and how to switch it on.

## The pieces that already exist

| File | What it is |
|---|---|
| `app/map/page.tsx` | The page: heading, description, then the mount component. You shouldn't need to change it. |
| `content/map.ts` | The page's text (description, slider labels, Home teaser). Placeholder wording is marked. |
| `components/map/FractalsMapMount.tsx` | **The mount point.** It draws the stage (`<div id="fractals-map-root">`) and the Time slider, and keeps the current time. This is where the visualiser is switched on. |
| `components/map/map-placeholder.tsx` | The "coming soon" picture shown until then. |
| `lib/map/types.ts` | The shapes of the data the visualiser receives (`MapPlanet`, `FractalsMapProps`). |
| `lib/map/sample-planets.ts` | Four made-up placeholder planets. Replace them with the real ones. |

## What the visualiser receives

Your component gets these props (`FractalsMapProps` in `lib/map/types.ts`):

- `planets`: a list of `MapPlanet`. Each has:
  - `id`, `name`, `colour` (hex) and `symbol` (an icon key from `lib/world-symbols.ts`).
  - Optionally `worldId`, linking the planet to a world in the database (so a click could open that world in the Story Library).
  - Its orbit: `orbitRadius` (distance from what it circles), `periodDays` (days for one lap) and `phaseDeg` (where it starts at day 0, in degrees).
  - `parentId` for moons (the planet it circles).
- `time`: days since the starting point (day 0). The Time slider sets it.
- `onTimeChange(time)`: call this if your map changes the time itself (for example a play button or dragging a planet). The slider follows.
- `onSelectPlanet(id)` (optional): call this when someone clicks or keyboard-selects a planet.

A planet's angle at a given time is `phaseDeg + 360 × time / periodDays`. Moons add their own orbit around their parent's position.

## How to switch it on

1. **Create `components/map/FractalsMap.tsx`.** It must be a **Client Component**: the first line is `"use client";`. That's because it draws in the browser (canvas, SVG animation or WebGL), which can't run on the server. Give it a default export:

   ```tsx
   "use client";
   import type { FractalsMapProps } from "@/lib/map/types";

   export default function FractalsMap({ planets, time, onTimeChange, onSelectPlanet }: FractalsMapProps) {
     // Draw the planets here. Fill the parent element (it's already sized).
     return <canvas className="absolute inset-0 size-full" />;
   }
   ```

2. **Open `components/map/FractalsMapMount.tsx`** and replace this line:

   ```tsx
   const FractalsMap: ComponentType<FractalsMapProps> | null = null;
   ```

   with the lines below, and add `import dynamic from "next/dynamic";` to the imports at the top of the file:

   ```tsx
   const FractalsMap = dynamic(() => import("./FractalsMap"), {
     ssr: false,
     loading: () => <MapPlaceholder planets={[]} label="Loading the map…" />,
   });
   ```

   `next/dynamic` with `ssr: false` loads the map code only in the browser and only on this page, so the rest of the site stays fast. Once `FractalsMap` isn't `null`, the mount shows it instead of the placeholder, and the Time slider switches on automatically. `npm run lint` will then point out two imports that are no longer needed (`ComponentType` and `FractalsMapProps`): delete them. (These steps were tried with a test component on 2026-12-08: it showed up in the stage and the slider switched on.)

3. **Replace the sample planets** in `lib/map/sample-planets.ts` with the real ones, and the placeholder text in `content/map.ts`. You can also set the slider's range by passing `maxDays` in `app/map/page.tsx`.

4. **Check it** at phone width (360px) and desktop, in light and dark mode, and with the keyboard only. The stage always uses the dark colour scheme (the `theme-dark` class), so use the theme's colour classes (`bg-primary`, `text-on-surface` and so on) rather than fixed colours. Respect "reduced motion" (`prefers-reduced-motion`) by not animating on your own.

## The stage's size

The stage fills the page width: 16:9 on screens 640px and wider, taller (3:4) on phones, and never less than 60% of the screen height. It is a size container, so inside it CSS can use `cqw` / `cqh` / `cqmin` units (percentages of the stage) to keep orbits round. Your component should fill it (`absolute inset-0`) and redraw when it resizes (a `ResizeObserver`).

## Later: planets in the database

There are no planet tables yet (decision 0025), because the visualiser isn't designed and the data it needs may change. When it settles, the planets can move into a `planets` table (with `world_id` pointing to `worlds`), and `app/map/page.tsx` can load them instead of the sample file. The props stay the same.
