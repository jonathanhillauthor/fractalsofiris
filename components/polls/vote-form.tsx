"use client";

import { useActionState } from "react";
import { votePoll } from "@/app/polls/actions";
import { Notice } from "@/components/site/page";
import { Button } from "@/components/ui/button";
import type { PollView } from "@/lib/polls";

// The answer choices for a signed-in fan who hasn't voted yet.
export function VoteForm({ poll }: { poll: PollView }) {
  const [state, formAction, pending] = useActionState(votePoll, {});
  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="poll_id" value={poll.id} />
      <fieldset className="flex flex-col gap-1">
        <legend className="sr-only">{poll.question}</legend>
        {poll.options.map((o) => (
          <label
            key={o.id}
            className="state-layer flex cursor-pointer items-center gap-3 rounded-sm px-3 py-2.5 type-body-large has-[:checked]:bg-secondary-container has-[:checked]:text-on-secondary-container"
          >
            <input type="radio" name="option_id" value={o.id} required className="size-5 shrink-0 cursor-pointer accent-primary" />
            {o.label}
          </label>
        ))}
      </fieldset>
      {state.error && (
        <Notice tone="error" role="alert">
          {state.error}
        </Notice>
      )}
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Voting…" : "Vote"}
        </Button>
      </div>
    </form>
  );
}
