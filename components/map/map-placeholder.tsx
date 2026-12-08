import type { CSSProperties } from "react";
import type { MapPlanet } from "@/lib/map/types";

// The "coming soon" picture inside the map stage: a centre, a few faint
// orbits and dots, drawn with CSS only. Purely decorative: the stage itself
// carries the accessible label. Sizes use container units (cqmin = the
// stage's smaller side), so the orbits stay round at any stage shape.
export function MapPlaceholder({ planets, label }: { planets: MapPlanet[]; label: string }) {
  const top = planets.filter((p) => !p.parentId);
  const largest = Math.max(1, ...top.map((p) => p.orbitRadius));
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      {/* Faint glow at the centre */}
      <div className="absolute top-1/2 left-1/2 size-[40cqmin] -translate-1/2 rounded-full bg-primary/10 blur-3xl" />
      {top.map((planet) => {
        const size = `${(planet.orbitRadius / largest) * 84}cqmin`;
        return (
          <div
            key={planet.id}
            className="absolute top-1/2 left-1/2 -translate-1/2 rounded-full border border-outline-variant/70"
            style={{ width: size, height: size, rotate: `${planet.phaseDeg}deg` } as CSSProperties}
          >
            <span
              className="absolute top-0 left-1/2 size-[2.4cqmin] min-h-2 min-w-2 -translate-1/2 rounded-full bg-on-surface-variant/70"
            />
          </div>
        );
      })}
      <div className="absolute top-1/2 left-1/2 size-[5cqmin] min-h-4 min-w-4 -translate-1/2 rounded-full bg-primary/80 shadow-e3" />
      <p className="absolute top-1/2 left-1/2 mt-[9cqmin] -translate-x-1/2 rounded-full bg-surface-container-high/85 px-4 py-1.5 type-label-large whitespace-nowrap text-on-surface">
        {label}
      </p>
    </div>
  );
}
