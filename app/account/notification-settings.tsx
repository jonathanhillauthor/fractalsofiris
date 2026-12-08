"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/auth-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/text-field";
import { updateEmailNotifications } from "./actions";

export function NotificationSettings({ emailNotifications }: { emailNotifications: boolean }) {
  const [state, formAction, pending] = useActionState(updateEmailNotifications, {});
  return (
    <form action={formAction} className="flex flex-col gap-5">
      <Checkbox
        name="email_notifications"
        label="Email me about new stories and polls"
        supportingText="You'll always see news in the popup and under the bell when you visit the site."
        defaultChecked={emailNotifications}
      />
      <Button type="submit" variant="tonal" disabled={pending} className="self-start">
        {pending ? "Saving…" : "Save"}
      </Button>
      <FormMessage state={state} />
    </form>
  );
}
