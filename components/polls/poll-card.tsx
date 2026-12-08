import { LogIn } from "lucide-react";
import { TextLink } from "@/components/site/text-link";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import type { PollView } from "@/lib/polls";
import { PollResults } from "./poll-results";
import { VoteForm } from "./vote-form";

export function PollStatusChip({ status }: { status: PollView["status"] }) {
  const styles = {
    open: "bg-secondary-container text-on-secondary-container",
    closed: "bg-surface-container-highest text-on-surface-variant",
    draft: "bg-tertiary-container text-on-tertiary-container",
  }[status];
  const label = { open: "Open", closed: "Closed", draft: "Draft" }[status];
  return <span className={cn("shrink-0 rounded-sm px-2.5 py-1 type-label-medium", styles)}>{label}</span>;
}

function votesLabel(n: number) {
  return n === 1 ? "1 vote" : `${n.toLocaleString("en-US")} votes`;
}

/**
 * One poll. Signed-in fans who haven't voted see the choices (and can peek at
 * the results); everyone else sees the results. Visitors get a sign-in prompt.
 */
export function PollCard({
  poll,
  signedIn,
  headingLevel = "h2",
  className,
}: {
  poll: PollView;
  signedIn: boolean;
  headingLevel?: "h2" | "h3";
  className?: string;
}) {
  const Heading = headingLevel;
  const canVote = poll.status === "open" && signedIn && !poll.myVote;
  return (
    <Card id={`poll-${poll.id}`} variant="outlined" className={cn("flex scroll-mt-24 flex-col gap-5 p-5 sm:p-6", className)}>
      <div className="flex items-start justify-between gap-3">
        <Heading className="type-title-large">{poll.question}</Heading>
        <PollStatusChip status={poll.status} />
      </div>

      {canVote ? (
        <>
          <VoteForm poll={poll} />
          <details>
            <summary className="w-fit cursor-pointer rounded-xs type-label-large text-primary">See the results so far</summary>
            <div className="mt-4">
              <PollResults poll={poll} />
            </div>
          </details>
        </>
      ) : (
        <PollResults poll={poll} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 type-body-medium text-on-surface-variant">
        <span>{votesLabel(poll.totalVotes)}</span>
        {poll.status === "open" && !signedIn && (
          <span className="flex items-center gap-1.5">
            <LogIn size={16} aria-hidden="true" />
            <span>
              <TextLink href="/login">Sign in</TextLink> or <TextLink href="/signup">join free</TextLink> to vote
            </span>
          </span>
        )}
      </div>
    </Card>
  );
}
