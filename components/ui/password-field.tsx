"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { boxClasses, FieldWrapper } from "./text-field";

// A password box with an eye button that shows or hides what's typed.
// It starts hidden every time the page opens.
export function PasswordField({
  label,
  id,
  name,
  ...props
}: { label: string; name: string } & Omit<ComponentProps<"input">, "type" | "name" | "className">) {
  const [shown, setShown] = useState(false);
  const fieldId = id ?? `field-${name}`;
  const Icon = shown ? EyeOff : Eye;
  return (
    <FieldWrapper id={fieldId} label={label}>
      <div className="relative">
        <input
          id={fieldId}
          name={name}
          type={shown ? "text" : "password"}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={cn(boxClasses, "h-14 pr-14")}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? "Hide password" : "Show password"}
          title={shown ? "Hide password" : "Show password"}
          aria-controls={fieldId}
          className="state-layer absolute top-1/2 right-1 grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-on-surface-variant"
        >
          <Icon size={22} aria-hidden="true" />
        </button>
      </div>
    </FieldWrapper>
  );
}
