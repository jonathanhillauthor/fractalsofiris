"use client";

import { useActionState, type ReactNode } from "react";
import { Notice } from "@/components/site/page";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { ActionState } from "@/lib/admin";

// A form that sends to an admin Server Action and shows its result message.
export function ActionForm({
  action,
  children,
  submitLabel,
  pendingLabel = "Saving…",
  variant = "filled",
  className,
  footer,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children?: ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  variant?: ButtonVariant;
  className?: string;
  footer?: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className={cn("flex flex-col gap-4", className)}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant={variant} disabled={pending}>
          {pending ? pendingLabel : submitLabel}
        </Button>
        {footer}
      </div>
      {state.error && (
        <Notice tone="error" role="alert">
          {state.error}
        </Notice>
      )}
      {state.message && (
        <Notice tone="success" role="status">
          {state.message}
        </Notice>
      )}
    </form>
  );
}
