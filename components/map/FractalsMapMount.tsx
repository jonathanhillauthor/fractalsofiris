"use client";

import { useId, useState, type ComponentType } from "react";
import type { FractalsMapProps, MapPlanet } from "@/lib/map/types";
import { MapPlaceholder } from "./map-placeholder";

// Where the Fractals Map's orbital visualiser plugs in (see
// docs/fractals-map-integration.md and decision 0025).
//
// It renders the map stage (<div id="fractals-map-root">) and the time slider
// below it, and keeps the current time. Today there's no visualiser, so the
// stage shows a placeholder and the slider is disabled.
//
// TO PLUG IN THE REAL MAP: write components/map/FractalsMap.tsx (a Client
// Component whose default export takes FractalsMapProps), then replace the
// `null` below with this (and add `import dynamic from "next/dynamic";` at the top):
//
//   const FractalsMap = dynamic(() => import("./FractalsMap"), {
//     ssr: false,
//     loading: () => <MapPlaceholder planets={[]} label="Loading the map…" />,
//   });
//
// `ssr: false` means it only loads in the browser (canvas/WebGL code can't run
// on the server), and only on this page.
const FractalsMap: ComponentType<FractalsMapProps> | null = null;

export const MAP_ROOT_ID = "fractals-map-root";

export function FractalsMapMount({
  planets,
  label,
  comingSoon,
  time: timeText,
}: {
  planets: MapPlanet[];
  /** Accessible name of the stage, e.g. "Fractals Map". */
  label: string;
  comingSoon: string;
  time: { label: string; start: string; end: string; note: string; maxDays?: number };
}) {
  const [time, setTime] = useState(0);
  const [, setSelected] = useState<string | null>(null);
  const sliderId = useId();
  const ready = FractalsMap !== null;

  return (
    <div className="flex flex-col gap-6">
      <div
        id={MAP_ROOT_ID}
        role={ready ? undefined : "img"}
        aria-label={ready ? undefined : `${label}: ${comingSoon}`}
        // theme-dark: the dark colour scheme in either theme, for a night-sky stage.
        className="theme-dark relative min-h-[60vh] w-full overflow-hidden rounded-lg bg-surface-container-lowest text-on-surface shadow-e1 aspect-[3/4] sm:aspect-video"
        style={{ containerType: "size" }}
      >
        {FractalsMap ? (
          <FractalsMap planets={planets} time={time} onTimeChange={setTime} onSelectPlanet={setSelected} />
        ) : (
          <MapPlaceholder planets={planets} label={comingSoon} />
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={sliderId} className="type-title-medium text-on-surface">
          {timeText.label}
        </label>
        <input
          id={sliderId}
          type="range"
          className="m3-slider"
          min={0}
          max={timeText.maxDays ?? 1000}
          value={time}
          onChange={(e) => setTime(Number(e.target.value))}
          disabled={!ready}
          aria-describedby={ready ? undefined : `${sliderId}-note`}
        />
        <div className="flex justify-between type-label-medium text-on-surface-variant">
          <span>{timeText.start}</span>
          <span>{timeText.end}</span>
        </div>
        {!ready && (
          <p id={`${sliderId}-note`} className="type-body-medium text-on-surface-variant">
            {timeText.note}
          </p>
        )}
      </div>
    </div>
  );
}
