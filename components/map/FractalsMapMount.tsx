"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { MapPlanet } from "@/lib/map/types";
import { MapPlaceholder } from "./map-placeholder";

// Where the Fractals Map's orbital visualiser plugs in (see
// docs/fractals-map-integration.md and decision 0025).
//
// It renders the map stage (<div id="fractals-map-root">) and loads the map
// into it. The map is the separate fractal-orbital site, shown in an iframe
// by ./FractalsMap.tsx. It has its own play button and time bar, so this page
// no longer has its own Time slider.
//
// `ssr: false` means the map only loads in the browser, and only on this page.
const FractalsMap = dynamic(() => import("./FractalsMap"), {
  ssr: false,
  loading: () => <MapPlaceholder planets={[]} label="Loading the map…" />,
});

export const MAP_ROOT_ID = "fractals-map-root";

export function FractalsMapMount({ planets }: { planets: MapPlanet[] }) {
  // Kept for the FractalsMapProps contract. The embedded map keeps its own
  // time today; these could later be linked to it with postMessage
  // (fractal-orbital's docs/embedding.md, section 4).
  const [time, setTime] = useState(0);
  const [, setSelected] = useState<string | null>(null);

  return (
    <div
      id={MAP_ROOT_ID}
      // theme-dark: the dark colour scheme in either theme, for a night-sky stage.
      className="theme-dark relative min-h-[60vh] w-full overflow-hidden rounded-lg bg-surface-container-lowest text-on-surface shadow-e1 aspect-[3/4] sm:aspect-video"
      style={{ containerType: "size" }}
    >
      <FractalsMap planets={planets} time={time} onTimeChange={setTime} onSelectPlanet={setSelected} />
    </div>
  );
}
