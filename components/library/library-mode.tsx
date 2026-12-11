"use client";

import { Globe2, Search } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

// The choice at the top of the Story Library: browse by world (what the
// library has always shown) or search stories. Story search is a placeholder
// for now; later it will list stories newest first and filter by world,
// storyline, year, characters or name, and may become the default.
type Mode = "world" | "search";

const MODES: { id: Mode; label: string; icon: ReactNode }[] = [
  { id: "world", label: "Browse by world", icon: <Globe2 size={18} aria-hidden="true" /> },
  { id: "search", label: "Story search", icon: <Search size={18} aria-hidden="true" /> },
];

export function LibraryMode({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("world");
  return (
    <>
      <div role="tablist" aria-label="How to find stories" className="mb-6 inline-flex rounded-full border border-outline">
        {MODES.map((m, i) => {
          const selected = mode === m.id;
          return (
            <button
              key={m.id}
              id={`library-tab-${m.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`library-panel-${m.id}`}
              onClick={() => setMode(m.id)}
              className={cn(
                "state-layer inline-flex h-10 cursor-pointer items-center gap-2 px-4 type-label-large",
                i === 0 ? "rounded-l-full border-r border-outline" : "rounded-r-full",
                selected ? "bg-secondary-container text-on-secondary-container" : "text-on-surface",
              )}
            >
              {m.icon}
              {m.label}
            </button>
          );
        })}
      </div>
      <div id="library-panel-world" role="tabpanel" aria-labelledby="library-tab-world" hidden={mode !== "world"}>
        {children}
      </div>
      <div id="library-panel-search" role="tabpanel" aria-labelledby="library-tab-search" hidden={mode !== "search"}>
        <div className="flex flex-col items-start gap-2 rounded-lg border border-dashed border-outline-variant p-6">
          <h2 className="type-title-large">Story search is coming soon</h2>
          <p className="max-w-prose type-body-large text-on-surface-variant">
            Soon you&apos;ll be able to see every story, newest first, and search by world, storyline, year, characters or
            name. For now, browse by world.
          </p>
        </div>
      </div>
    </>
  );
}
