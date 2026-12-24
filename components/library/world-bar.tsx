import Link from "next/link";
import type { CSSProperties } from "react";
import { WorldSymbol } from "@/components/world/WorldSymbol";
import { cn } from "@/lib/cn";
import { worldDescription } from "@/lib/worlds/description";
import { WorldPreview } from "./world-preview";

export type WorldBarItem = {
  id: string;
  slug: string;
  name: string;
  color: string;
  symbol: string;
  description?: string | null;
  hasPublished: boolean;
  /** Unpublished stories the viewer can see (always 0 for readers). */
  draftCount?: number;
};

// The row of all 12 worlds along the top of the library. Worlds with
// published stories come first (otherwise in their usual order) and open their
// page; worlds without are a little dimmed and open a pop-up with their
// description instead.
// On narrow screens the row scrolls sideways.
export function WorldBar({ worlds, currentSlug }: { worlds: WorldBarItem[]; currentSlug?: string }) {
  return (
    <nav aria-label="Worlds" className="-mx-4 mb-8 sm:-mx-6">
      <ul className="flex gap-2 overflow-x-auto px-4 pt-1 pb-3 sm:px-6 [scrollbar-width:thin]">
        {[...worlds].sort((a, b) => Number(b.hasPublished) - Number(a.hasPublished)).map((world) => {
          const current = world.slug === currentSlug;
          const inner = (
            <>
              <WorldSymbol symbol={world.symbol} height={44} name={world.name} decorative color={world.color} />
              <span className="flex flex-col leading-tight">
                <span className="type-label-large whitespace-nowrap">{world.name}</span>
                {!world.hasPublished && (
                  <span className="type-label-small whitespace-nowrap text-on-surface-variant">Coming soon</span>
                )}
              </span>
            </>
          );
          const base =
            "flex h-14 items-center gap-2 rounded-full border py-1 pr-4 pl-2.5 transition-colors";
          return (
            <li key={world.id} style={{ "--world": world.color } as CSSProperties} className="shrink-0">
              {world.hasPublished ? (
                <Link
                  href={`/library/${world.slug}`}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "state-layer",
                    base,
                    current
                      ? "border-world-ink bg-secondary-container text-on-secondary-container"
                      : "border-outline-variant bg-surface text-on-surface",
                  )}
                >
                  {inner}
                </Link>
              ) : (
                <WorldPreview
                  slug={world.slug}
                  name={world.name}
                  description={worldDescription(world)}
                  symbol={<WorldSymbol symbol={world.symbol} height={112} name={world.name} decorative color={world.color} />}
                  adminHref={world.draftCount ? `/library/${world.slug}` : undefined}
                  className={cn(
                    "state-layer cursor-pointer text-left",
                    base,
                    current
                      ? "border-world-ink bg-secondary-container text-on-secondary-container"
                      : "border-outline-variant bg-surface text-on-surface opacity-75",
                  )}
                >
                  {inner}
                </WorldPreview>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
