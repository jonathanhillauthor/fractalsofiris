"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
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
  // Stretched over the whole page: "full screen" for iPhones (see FractalsMap).
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!expanded) return;
    // Keep the page behind the map from scrolling, and let Escape close it.
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setExpanded(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  return (
    <div
      id={MAP_ROOT_ID}
      // theme-dark: the dark colour scheme in either theme, for a night-sky stage.
      // flex-1: fills the space the map page leaves below its heading; min-h-60
      // keeps it usable on very short screens (phones held sideways).
      className={cn(
        "theme-dark overflow-hidden bg-surface-container-lowest text-on-surface",
        expanded ? "fixed inset-0 z-50 h-dvh w-full" : "relative min-h-60 w-full flex-1 rounded-lg shadow-e1",
      )}
      style={{ containerType: "size" }}
    >
      <FractalsMap
        planets={planets}
        time={time}
        onTimeChange={setTime}
        onSelectPlanet={setSelected}
        expanded={expanded}
        onExpand={setExpanded}
      />
    </div>
  );
}
