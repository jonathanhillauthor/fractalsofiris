import type { CSSProperties, ReactNode } from "react";
import { WorldSymbol } from "@/components/world/WorldSymbol";
import { cn } from "@/lib/cn";
import { planetWidth } from "@/lib/worlds/symbols";

// The "fancy" border used for storyline and story cards: a double line in the
// world's colour, small diamond ornaments at the corners, and the world's
// symbol (the portrait planet icon) set into the middle of the top edge, with
// the lines broken behind it.
//
// Everything about the look lives in this one file, so it can be redesigned
// in one place. The colour comes from the database (worlds.color). The outer
// line and corners use the EXACT colour, so they match the ring of the planet
// icon. Pale colours in the light theme (and dark ones in the dark theme) get
// a thin outline in `world-edge`, which is transparent for every other colour
// (see app/globals.css and decision 0028).
export function WorldFrame({
  color,
  symbol,
  symbolLabel,
  symbolHeight = 48,
  muted = false,
  className,
  contentClassName,
  children,
}: {
  color: string;
  symbol: string;
  /** The world's name, for the symbol's alt text. Omit if the name is shown nearby. */
  symbolLabel?: string;
  /** How tall the symbol is, in CSS px. 48 on cards; larger for page headers. */
  symbolHeight?: number;
  /** Greyed-out look, e.g. for a locked story. */
  muted?: boolean;
  className?: string;
  contentClassName?: string;
  children: ReactNode;
}) {
  const half = Math.round(symbolHeight / 2);
  // The gap in the top lines: a little wider than the oval.
  const gap = planetWidth(symbolHeight) + 14;
  const edge = "ring-1 ring-world-edge";
  const corner = cn("absolute size-2.5 rotate-45 border-2 border-world bg-surface-container-low", edge);
  return (
    <div
      style={{ "--world": color, marginTop: half } as CSSProperties}
      className={cn("relative rounded-md bg-surface-container-low", muted && "grayscale-[85%]", className)}
    >
      {/* Outer line (exact colour, with an outline only when it's too faint) and inner line */}
      <div
        aria-hidden="true"
        className={cn("pointer-events-none absolute inset-0 rounded-md border-2 border-world inset-ring-1 inset-ring-world-edge", edge)}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-[5px] rounded-sm border border-world-ink/60" />
      {/* Corner ornaments */}
      <span aria-hidden="true" className={cn(corner, "-top-[4px] -left-[4px]")} />
      <span aria-hidden="true" className={cn(corner, "-top-[4px] -right-[4px]")} />
      <span aria-hidden="true" className={cn(corner, "-bottom-[4px] -left-[4px]")} />
      <span aria-hidden="true" className={cn(corner, "-right-[4px] -bottom-[4px]")} />
      {/* The break in the top lines behind the symbol */}
      <span
        aria-hidden="true"
        style={{ width: gap }}
        className="pointer-events-none absolute -top-px left-1/2 h-[9px] -translate-x-1/2 bg-surface-container-low"
      />
      {/* The symbol itself, centred on the top edge. No background: the icon has its own ring. */}
      <WorldSymbol
        symbol={symbol}
        height={symbolHeight}
        name={symbolLabel ?? ""}
        decorative={!symbolLabel}
        color={color}
        style={{ top: -half }}
        className="absolute left-1/2 -translate-x-1/2"
      />
      <div style={{ paddingTop: half + 12 }} className={cn("relative px-5 pb-5 sm:px-6", contentClassName)}>
        {children}
      </div>
    </div>
  );
}
