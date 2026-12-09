import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { planetSources, planetWidth, symbolEntry } from "@/lib/worlds/symbols";

// Draws a world's symbol at a given height. EVERY world symbol on the site
// goes through this component (see lib/worlds/symbols.ts for the list).
//
// Planet icons are portrait ovals (10:13). They are drawn exactly `height` px
// tall and `height × 10/13` wide, never stretched or cropped. Up to 64 px tall
// the bold files are used (thicker strokes that stay readable when small);
// taller ones use the detailed files. Each pair offers a 1× and a 2× file, and
// the browser picks the sharp one for the screen.
//
// The old line icons (star, leaf, …) are drawn in a filled circle of the
// world's colour, `height` px across, as before.
export function WorldSymbol({
  symbol,
  height,
  name,
  decorative = false,
  color,
  className,
  style,
}: {
  /** The key stored in worlds.symbol, e.g. "planet-iris". */
  symbol: string;
  /** Display height in CSS px. */
  height: number;
  /** The world's name, for the alt text ("Iris symbol"). */
  name: string;
  /** True when the world's name is shown right next to the symbol: alt="" so it isn't read twice. */
  decorative?: boolean;
  /** The world's colour, for line icons. Defaults to the surrounding --world colour. */
  color?: string;
  className?: string;
  /** Extra inline styles, e.g. positioning. Width and height are always set here. */
  style?: CSSProperties;
}) {
  const entry = symbolEntry(symbol);
  const alt = decorative ? "" : `${name} symbol`;

  if (entry.kind === "planet") {
    const width = planetWidth(height);
    const { src, srcSet } = planetSources(entry.images, height);
    return (
      // A plain <img> rather than next/image: the files are already made at the
      // sizes needed (64–512 px), so there is nothing left to optimise, and
      // srcset with `sizes` lets the browser pick the sharp one. Lazy: icons
      // further down long lists (My Library) load as they come near the screen;
      // width and height are fixed, so nothing jumps when they arrive.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        srcSet={srcSet}
        sizes={`${width}px`}
        width={width}
        height={height}
        alt={alt}
        draggable={false}
        decoding="async"
        loading="lazy"
        style={{ ...style, width, height }}
        className={cn("inline-block shrink-0 object-contain select-none", className)}
      />
    );
  }

  const { Icon } = entry;
  return (
    <span
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : alt}
      aria-hidden={decorative ? "true" : undefined}
      style={{ ...style, ...(color ? { "--world": color } : {}), width: height, height } as CSSProperties}
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-world text-on-world", className)}
    >
      <Icon size={Math.round(height * 0.55)} aria-hidden="true" />
    </span>
  );
}
