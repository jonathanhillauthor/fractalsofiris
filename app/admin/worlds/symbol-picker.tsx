"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { WorldSymbol } from "@/components/world/WorldSymbol";
import { cn } from "@/lib/cn";
import { SYMBOL_KEYS, symbolEntry, type WorldSymbolKey } from "@/lib/worlds/symbols";

const GROUPS: { title: string; keys: WorldSymbolKey[] }[] = [
  { title: "Planet icons", keys: SYMBOL_KEYS.filter((k) => k.startsWith("planet-")) },
  { title: "Simple icons", keys: SYMBOL_KEYS.filter((k) => !k.startsWith("planet-")) },
];

// The world's symbol on the admin form: a large preview of the chosen symbol,
// and a "Change symbol" panel listing every symbol with a small picture,
// planet icons first. Underneath they're ordinary radio buttons named
// "symbol", so the form sends the chosen key and the keyboard works as usual
// (arrow keys move between options).
export function SymbolPicker({
  id,
  defaultValue,
  worldName,
  color,
}: {
  id: string;
  defaultValue: string;
  worldName: string;
  color: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const chosen = symbolEntry(value);
  return (
    <fieldset className="flex flex-col gap-2 sm:col-span-2">
      <legend className="mb-1 type-body-medium font-medium text-on-surface-variant">Symbol</legend>
      <div className="flex items-center gap-4">
        <WorldSymbol symbol={value} height={96} name={worldName} color={color} />
        <p className="type-body-large text-on-surface" aria-live="polite">
          {chosen.label}
        </p>
      </div>
      <details className="group rounded-xs border border-outline">
        <summary className="state-layer flex h-12 cursor-pointer list-none items-center justify-between rounded-xs px-4 type-label-large text-primary [&::-webkit-details-marker]:hidden">
          Change symbol
          <ChevronDown size={18} aria-hidden="true" className="transition-transform group-open:rotate-180" />
        </summary>
        <div className="flex flex-col gap-4 border-t border-outline-variant p-3">
          {GROUPS.map((group) => (
            <div key={group.title} role="group" aria-labelledby={`${id}-${group.title}`}>
              <p id={`${id}-${group.title}`} className="mb-2 type-label-medium text-on-surface-variant">
                {group.title}
              </p>
              <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                {group.keys.map((key) => (
                  <li key={key}>
                    <label
                      className={cn(
                        "state-layer flex min-h-12 cursor-pointer items-center gap-2 rounded-sm px-2 py-1 type-body-medium text-on-surface",
                        "has-checked:bg-secondary-container has-checked:text-on-secondary-container has-focus-visible:outline-2 has-focus-visible:outline-primary",
                      )}
                    >
                      <input
                        type="radio"
                        name="symbol"
                        value={key}
                        checked={value === key}
                        onChange={() => setValue(key)}
                        className="sr-only"
                      />
                      <WorldSymbol symbol={key} height={40} name="" decorative color={color} />
                      {symbolEntry(key).label}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </details>
    </fieldset>
  );
}
