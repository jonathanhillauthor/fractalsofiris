"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/auth/actions";
import { Notice } from "@/components/site/page";
import { Button } from "@/components/ui/button";
import { PasswordField } from "@/components/ui/password-field";
import { TextField } from "@/components/ui/text-field";

type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "password";
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
};

// A simple form that submits to a Server Action and shows its error or success message.
export function AuthForm({
  action,
  fields,
  submitLabel,
  pendingLabel = "Please wait…",
  idPrefix = "auth",
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  fields: Field[];
  submitLabel: string;
  pendingLabel?: string;
  /** Keeps field ids unique when a page has two forms with the same field names. */
  idPrefix?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {fields.map(({ type = "text", required = true, name, ...f }) => {
        const props = { ...f, name, required, id: `${idPrefix}-${name}` };
        return type === "password" ? <PasswordField key={name} {...props} /> : <TextField key={name} type={type} {...props} />;
      })}
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? pendingLabel : submitLabel}
      </Button>
      <FormMessage state={state} />
    </form>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (state.error) {
    return (
      <Notice tone="error" role="alert">
        {state.error}
      </Notice>
    );
  }
  if (state.message) {
    return (
      <Notice tone="success" role="status">
        {state.message}
      </Notice>
    );
  }
  return null;
}
