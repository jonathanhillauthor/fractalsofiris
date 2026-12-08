"use client";

import { useActionState } from "react";
import { Notice } from "@/components/site/page";
import { TextLink } from "@/components/site/text-link";
import { Button } from "@/components/ui/button";
import { unsubscribe } from "./actions";

export function UnsubscribeForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState(unsubscribe, {});
  if (state.done) {
    return (
      <Notice tone="success" role="status">
        Done. You won&apos;t get notification emails any more. You&apos;ll still see news on the site when you sign in, and you can
        turn emails back on in your <TextLink href="/account#notifications">account settings</TextLink>.
      </Notice>
    );
  }
  return (
    <form action={formAction} className="flex flex-col items-start gap-4">
      <input type="hidden" name="token" value={token} />
      <Button type="submit" disabled={pending}>
        {pending ? "Turning off…" : "Turn off notification emails"}
      </Button>
      {state.error && (
        <Notice tone="error" role="alert">
          {state.error}
        </Notice>
      )}
    </form>
  );
}
