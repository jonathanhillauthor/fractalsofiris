import { ArrowRight } from "lucide-react";
import { PollCard } from "@/components/polls/poll-card";
import { LinkButton } from "@/components/ui/button";
import { loadOrNull } from "@/lib/data/errors";
import { getNewestOpenPoll } from "@/lib/data/polls";
import { getCurrentUser } from "@/lib/profile";

// The newest open poll on the home page; nothing when no poll is open.
export async function HomePoll() {
  const [poll, user] = await Promise.all([loadOrNull(getNewestOpenPoll), getCurrentUser()]);
  if (!poll) return null;
  return (
    <section aria-labelledby="poll-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="poll-heading" className="type-headline-small">
          Have your say
        </h2>
        <LinkButton href="/polls" variant="text" icon={<ArrowRight size={18} />}>
          All polls
        </LinkButton>
      </div>
      <PollCard poll={poll} signedIn={!!user} headingLevel="h3" className="max-w-2xl" />
    </section>
  );
}
