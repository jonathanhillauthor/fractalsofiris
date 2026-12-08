"use client";

import { useState, useTransition, type ReactNode } from "react";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useSnackbar } from "@/components/ui/snackbar";
import type { ActionState } from "@/lib/admin";

// A button that asks "Are you sure?" in a dialog before running an action
// (deleting a story, removing a storyline, ...).
export function ConfirmButton({
  action,
  fields,
  label,
  title,
  children,
  confirmLabel = "Delete",
  variant = "text",
  icon,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  /** Hidden form values sent to the action, e.g. { id }. */
  fields: Record<string, string>;
  label: string;
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  variant?: ButtonVariant;
  icon?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const show = useSnackbar();

  function confirm() {
    const data = new FormData();
    for (const [k, v] of Object.entries(fields)) data.set(k, v);
    startTransition(async () => {
      const result = await action({}, data);
      setOpen(false);
      show(result.error ?? result.message ?? "Done.");
    });
  }

  return (
    <>
      <Button variant={variant} icon={icon} onClick={() => setOpen(true)} className={variant === "text" ? "text-error" : undefined}>
        {label}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        actions={
          <>
            <Button variant="text" onClick={() => setOpen(false)} disabled={pending}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirm} disabled={pending}>
              {pending ? "Working…" : confirmLabel}
            </Button>
          </>
        }
      >
        {children}
      </Dialog>
    </>
  );
}

// A small button that runs an action straight away (move up, publish, ...).
export function ActionButton({
  action,
  fields,
  children,
  variant = "text",
  label,
  icon,
  disabled,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  fields: Record<string, string>;
  children?: ReactNode;
  variant?: ButtonVariant;
  /** Screen-reader label when the button only shows an icon. */
  label?: string;
  icon?: ReactNode;
  disabled?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const show = useSnackbar();
  return (
    <Button
      variant={variant}
      icon={icon}
      aria-label={label}
      title={label}
      disabled={disabled || pending}
      className={children ? undefined : "px-2 pl-2"}
      onClick={() => {
        const data = new FormData();
        for (const [k, v] of Object.entries(fields)) data.set(k, v);
        startTransition(async () => {
          const result = await action({}, data);
          if (result.error || result.message) show(result.error ?? result.message!);
        });
      }}
    >
      {children ?? <span className="sr-only">{label}</span>}
    </Button>
  );
}
