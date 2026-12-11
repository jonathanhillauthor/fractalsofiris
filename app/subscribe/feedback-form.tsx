"use client";

import { MessageSquareText } from "lucide-react";
import { useActionState, useState } from "react";
import { Notice } from "@/components/site/page";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/text-field";
import { sendFeedback } from "./actions";

// The "What would you like to see when you become a Fractal?" button and its form.
export function FeedbackButton({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  // A new key gives a fresh, empty form each time the dialog opens after sending.
  const [formKey, setFormKey] = useState(0);
  return (
    <>
      <Button variant="outlined" icon={<MessageSquareText size={18} />} onClick={() => setOpen(true)} className="h-auto! min-h-10 max-w-full whitespace-normal! py-2 text-left">
        What would you like to see when you become a Fractal?
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="What would you like to see?">
        <FeedbackForm key={formKey} signedIn={signedIn} onDone={() => { setOpen(false); setFormKey((k) => k + 1); }} />
      </Dialog>
    </>
  );
}

function FeedbackForm({ signedIn, onDone }: { signedIn: boolean; onDone: () => void }) {
  const [state, formAction, pending] = useActionState(sendFeedback, {});

  if (state.ok) {
    return (
      <div className="flex flex-col gap-4">
        <Notice tone="success" role="status">Thank you! Your message has been sent.</Notice>
        <div className="flex justify-end">
          <Button variant="text" onClick={onDone}>Close</Button>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4 pt-2">
      <p>Becoming a Fractal is on its way. Tell us what would make it worth it for you: more stories, early access, extras…</p>
      <TextField id="feedback-message" name="message" label="Your message" multiline rows={5} maxLength={2000} required defaultValue={state.values?.message} />
      {!signedIn && (
        <TextField
          id="feedback-email"
          name="email"
          type="email"
          label="Your email (optional)"
          autoComplete="email"
          defaultValue={state.values?.email}
          supportingText="Only if you'd like a reply."
        />
      )}
      {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor="feedback-website">Website</label>
        <input id="feedback-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {state.error && <Notice tone="error" role="alert">{state.error}</Notice>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="text" onClick={onDone}>Cancel</Button>
        <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Send"}</Button>
      </div>
    </form>
  );
}
