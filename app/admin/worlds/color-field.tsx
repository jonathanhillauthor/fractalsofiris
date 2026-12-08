"use client";

import { useState } from "react";

// Colour picker and hex field that stay in step. Only the hex field is sent.
export function ColorField({ id, defaultValue }: { id: string; defaultValue: string }) {
  const [value, setValue] = useState(defaultValue);
  const valid = /^#[0-9a-f]{6}$/i.test(value);
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={`${id}-hex`} className="type-body-medium font-medium text-on-surface-variant">
        Colour
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label="Pick a colour"
          value={valid ? value : "#000000"}
          onChange={(e) => setValue(e.target.value.toUpperCase())}
          className="h-14 w-14 shrink-0 cursor-pointer rounded-xs border border-outline bg-transparent p-1"
        />
        <input
          id={`${id}-hex`}
          name="color"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          pattern="#[0-9A-Fa-f]{6}"
          maxLength={7}
          required
          aria-invalid={valid ? undefined : true}
          className="h-14 w-full rounded-xs border border-outline bg-transparent px-4 font-mono type-body-large text-on-surface focus:outline-2 focus:outline-offset-0 focus:outline-primary aria-invalid:border-error"
        />
      </div>
    </div>
  );
}
