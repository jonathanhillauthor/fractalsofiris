import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import type { PollView } from "@/lib/polls";

// Results as horizontal bars with percentages. The numbers are written out,
// so screen readers don't need the bars.
export function PollResults({ poll }: { poll: PollView }) {
  return (
    <ul className="flex flex-col gap-3">
      {poll.options.map((o) => {
        const mine = poll.myVote === o.id;
        return (
          <li key={o.id} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-3 type-body-large">
              <span className={cn("flex items-center gap-1.5", mine && "font-medium")}>
                {o.label}
                {mine && (
                  <span className="inline-flex items-center gap-0.5 type-label-medium text-secondary">
                    <Check size={14} aria-hidden="true" /> Your vote
                  </span>
                )}
              </span>
              <span className="shrink-0 type-label-large text-on-surface-variant">
                {o.percent}%<span className="sr-only"> ({o.votes} {o.votes === 1 ? "vote" : "votes"})</span>
              </span>
            </div>
            <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-surface-container-highest">
              <div
                className={cn("h-full rounded-full", mine ? "bg-secondary" : "bg-primary")}
                style={{ width: `${o.percent}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
