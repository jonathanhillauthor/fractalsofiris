import { Vote } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/library/empty-state";
import { PollCard } from "@/components/polls/poll-card";
import { LoadingCards } from "@/components/site/loading";
import { Page } from "@/components/site/page";
import { SetupNeeded } from "@/components/site/setup-needed";
import { loadOrNull } from "@/lib/data/errors";
import { getPolls } from "@/lib/data/polls";
import { getCurrentUser } from "@/lib/profile";

export const metadata: Metadata = {
  title: "Polls",
  description: "Have your say in what comes next for Fractals of Iris.",
};

async function PollList() {
  const [polls, user] = await Promise.all([loadOrNull(getPolls), getCurrentUser()]);
  if (!polls) return <SetupNeeded />;
  // Drafts are only visible to the admin; they're managed on /admin/polls.
  const shown = polls.filter((p) => p.status !== "draft");
  if (shown.length === 0) {
    return (
      <EmptyState icon={<Vote size={32} />} title="No polls yet">
        When there&apos;s a question to vote on, it will appear here.
      </EmptyState>
    );
  }
  return (
    <ul className="flex flex-col gap-4">
      {shown.map((poll) => (
        <li key={poll.id}>
          <PollCard poll={poll} signedIn={!!user} />
        </li>
      ))}
    </ul>
  );
}

export default function PollsPage() {
  return (
    <Page title="Polls" description="Have your say in what comes next. Anyone with a free account can vote once per poll.">
      <Suspense fallback={<LoadingCards count={2} />}>
        <PollList />
      </Suspense>
    </Page>
  );
}
