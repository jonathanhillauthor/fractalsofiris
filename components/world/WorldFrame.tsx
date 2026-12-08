import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { SymbolIcon } from "@/lib/world-symbols";

// The "fancy" border used for storyline and story cards: a double line in the
// world's colour, small diamond ornaments at the corners, and the world's
// symbol in a round badge set into the middle of the top edge.
//
// Everything about the look lives in this one file, so it can be redesigned
// in one place. The colour comes from the database (worlds.color); `world-ink`
// is that colour nudged towards the text colour so it stays visible in both
// light and dark mode (see app/globals.css).
export function WorldFrame({
  color,
  symbol,
  symbolLabel,
  muted = false,
  className,
  contentClassName,
  children,
}: {
  color: string;
  symbol: string;
  /** Screen-reader name for the badge, e.g. the world's name. Omit if the name is shown nearby. */
  symbolLabel?: string;
  /** Greyed-out look, e.g. for a locked story. */
  muted?: boolean;
  className?: string;
  contentClassName?: string;
  children: ReactNode;
}) {
  const corner = "absolute size-2.5 rotate-45 border-2 border-world-ink bg-surface-container-low";
  return (
    <div
      style={{ "--world": color } as CSSProperties}
      className={cn("relative mt-5 rounded-md bg-surface-container-low", muted && "grayscale-[85%]", className)}
    >
      {/* Outer and inner lines */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-md border-2 border-world-ink" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[5px] rounded-sm border border-world-ink/60"
      />
      {/* Corner ornaments */}
      <span aria-hidden="true" className={cn(corner, "-top-[4px] -left-[4px]")} />
      <span aria-hidden="true" className={cn(corner, "-top-[4px] -right-[4px]")} />
      <span aria-hidden="true" className={cn(corner, "-bottom-[4px] -left-[4px]")} />
      <span aria-hidden="true" className={cn(corner, "-right-[4px] -bottom-[4px]")} />
      {/* Symbol badge breaking the top edge */}
      <span
        role={symbolLabel ? "img" : undefined}
        aria-label={symbolLabel}
        aria-hidden={symbolLabel ? undefined : "true"}
        className="absolute -top-5 left-1/2 flex size-10 -translate-x-1/2 items-center justify-center rounded-full border-2 border-world-ink bg-surface-container-low text-world-ink ring-4 ring-surface-container-low"
      >
        <SymbolIcon symbol={symbol} size={20} />
      </span>
      <div className={cn("relative px-5 pt-8 pb-5 sm:px-6", contentClassName)}>{children}</div>
    </div>
  );
}

// The world's symbol on its own, in a filled circle of the world's colour.
export function WorldSymbol({
  color,
  symbol,
  size = 32,
  className,
}: {
  color: string;
  symbol: string;
  size?: 24 | 32 | 40 | 56;
  className?: string;
}) {
  const box = { 24: "size-6", 32: "size-8", 40: "size-10", 56: "size-14" }[size];
  return (
    <span
      aria-hidden="true"
      style={{ "--world": color } as CSSProperties}
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-world text-on-world", box, className)}
    >
      <SymbolIcon symbol={symbol} size={Math.round(size * 0.55)} />
    </span>
  );
}
