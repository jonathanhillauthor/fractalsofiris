"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

// Material 3 basic dialog, built on the browser's native <dialog>: it traps
// keyboard focus, closes on Escape, and hides the rest of the page from
// screen readers while open.
export function Dialog({
  open,
  onClose,
  title,
  icon,
  children,
  actions,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        // A click on the dimmed backdrop (the dialog element itself) closes it.
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        "m-auto w-[min(560px,calc(100vw-48px))] max-h-[calc(100dvh-48px)] rounded-xl bg-surface-container-high p-0 text-on-surface shadow-e3",
        className,
      )}
    >
      <div className="flex max-h-[calc(100dvh-48px)] flex-col gap-4 p-6">
        {icon && <div className="flex justify-center text-secondary" aria-hidden="true">{icon}</div>}
        <h2 id={titleId} className={cn("type-headline-small", icon ? "text-center" : null)}>
          {title}
        </h2>
        <div className="min-h-0 overflow-y-auto type-body-medium text-on-surface-variant">{children}</div>
        {actions && <div className="flex flex-wrap justify-end gap-2">{actions}</div>}
      </div>
    </dialog>
  );
}
