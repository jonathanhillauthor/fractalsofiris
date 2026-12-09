import { FractalsMapMount } from "@/components/map/FractalsMapMount";
import { MAP_PAGE } from "@/content/map";
import { SAMPLE_PLANETS } from "@/lib/map/sample-planets";

export const metadata = { title: MAP_PAGE.title, description: MAP_PAGE.description };

// The Fractals Map: the orbital map of the (fictional) Fractals of Iris
// worlds, embedded from the fractal-orbital site by FractalsMapMount
// (see docs/fractals-map-integration.md).
//
// Unlike other pages, this one is laid out to fit exactly one screen: a short
// heading, then the map filling the rest of the window below the top bar
// (4rem tall), so the map's own controls (time bar at the bottom, buttons at
// the top) are always in view, on phones and desktops alike. On short
// screens (phones held sideways) the description is hidden to make room.
export default function MapPage() {
  return (
    <div className="mx-auto flex h-[calc(100svh-4rem)] w-full max-w-6xl flex-col gap-3 px-4 py-4 sm:gap-4 sm:px-6 sm:py-6 short:gap-2 short:py-2">
      <div className="flex flex-none flex-col gap-1">
        <h1 className="type-headline-medium text-on-surface short:type-title-large">{MAP_PAGE.title}</h1>
        <p className="type-body-medium text-on-surface-variant short:hidden">{MAP_PAGE.description}</p>
      </div>
      <FractalsMapMount planets={SAMPLE_PLANETS} />
    </div>
  );
}
