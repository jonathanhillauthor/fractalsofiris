import { Eye, Lock, LockOpen, Trash2, Vote } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ActionForm } from "@/components/admin/action-form";
import { AdminHeader } from "@/components/admin/admin-header";
import { ActionButton, ConfirmButton } from "@/components/admin/confirm-button";
import { EmptyState } from "@/components/library/empty-state";
import { PollResults } from "@/components/polls/poll-results";
import { PollStatusChip } from "@/components/polls/poll-card";
import { LoadingCards } from "@/components/site/loading";
import { SetupNeeded } from "@/components/site/setup-needed";
import { Card } from "@/components/ui/card";
import { Checkbox, TextField } from "@/components/ui/text-field";
import { loadOrNull } from "@/lib/data/errors";
import { getPolls } from "@/lib/data/polls";
import { formatDateTime } from "@/lib/format";
import { MAX_POLL_OPTIONS, MIN_POLL_OPTIONS, type PollView } from "@/lib/polls";
import { closePoll, createPoll, deletePoll, openPoll, reopenPoll } from "./actions";

export const metadata = { title: "Polls" };

const NOTIFY_HELP = "A popup on the site, and an email to everyone who hasn't turned emails off.";

function NewPollForm() {
  return (
    <Card variant="filled" className="p-5">
      <h2 className="mb-4 type-title-large">New poll</h2>
      <ActionForm action={createPoll} submitLabel="Create poll" pendingLabel="Creating…">
        <TextField id="poll-question" name="question" label="Question" maxLength={300} required />
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 type-title-small">
            Answers ({MIN_POLL_OPTIONS} to {MAX_POLL_OPTIONS}; leave the ones you don&apos;t need empty)
          </legend>
          {Array.from({ length: MAX_POLL_OPTIONS }, (_, i) => (
            <TextField
              key={i}
              id={`poll-option-${i}`}
              name="option"
              label={`Answer ${i + 1}${i < MIN_POLL_OPTIONS ? "" : " (optional)"}`}
              maxLength={150}
              required={i < MIN_POLL_OPTIONS}
            />
          ))}
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 type-title-small">When</legend>
          <label className="flex cursor-pointer items-center gap-3 type-body-large">
            <input type="radio" name="status" value="open" defaultChecked className="size-5 accent-primary" />
            Open it now
          </label>
          <label className="flex cursor-pointer items-center gap-3 type-body-large">
            <input type="radio" name="status" value="draft" className="size-5 accent-primary" />
            Save as a draft (only you can see it)
          </label>
        </fieldset>
        <Checkbox name="notify" label="Notify subscribers when it opens" supportingText={NOTIFY_HELP} defaultChecked />
      </ActionForm>
    </Card>
  );
}

function AdminPollCard({ poll }: { poll: PollView }) {
  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="type-title-large">{poll.question}</h3>
        <PollStatusChip status={poll.status} />
      </div>
      <p className="type-body-small text-on-surface-variant">
        {poll.status === "draft" && `Created ${formatDateTime(poll.createdAt)}`}
        {poll.status !== "draft" && poll.openedAt && `Opened ${formatDateTime(poll.openedAt)}`}
        {poll.status === "closed" && poll.closedAt && ` · Closed ${formatDateTime(poll.closedAt)}`}
        {poll.status !== "draft" && ` · ${poll.totalVotes} ${poll.totalVotes === 1 ? "vote" : "votes"}`}
      </p>
      <PollResults poll={poll} />
      <div className="flex flex-wrap items-center gap-2">
        {poll.status === "draft" && (
          <ActionForm action={openPoll} submitLabel="Open poll" pendingLabel="Opening…" className="w-full">
            <input type="hidden" name="id" value={poll.id} />
            <Checkbox name="notify" label="Notify subscribers" supportingText={NOTIFY_HELP} defaultChecked />
          </ActionForm>
        )}
        {poll.status === "open" && (
          <ActionButton action={closePoll} fields={{ id: poll.id }} icon={<Lock size={18} />} variant="outlined">
            Close poll
          </ActionButton>
        )}
        {poll.status === "closed" && (
          <ActionButton action={reopenPoll} fields={{ id: poll.id }} icon={<LockOpen size={18} />} variant="outlined">
            Reopen
          </ActionButton>
        )}
        {poll.status !== "draft" && (
          <Link href={`/polls#poll-${poll.id}`} className="inline-flex items-center gap-1 rounded-xs px-3 type-label-large text-primary hover:underline">
            <Eye size={16} aria-hidden="true" /> View on the site
          </Link>
        )}
        <ConfirmButton action={deletePoll} fields={{ id: poll.id }} label="Delete" icon={<Trash2 size={18} />} title="Delete this poll?">
          <p>The poll, its answers and all votes will be removed for good. Closing it keeps the results visible instead.</p>
        </ConfirmButton>
      </div>
    </Card>
  );
}

async function Polls() {
  const polls = await loadOrNull(getPolls);
  if (!polls) return <SetupNeeded />;
  return (
    <div className="flex flex-col gap-8">
      <NewPollForm />
      {polls.length === 0 ? (
        <EmptyState icon={<Vote size={32} />} title="No polls yet">
          Create one above. Open polls appear on the Polls page, and the newest one on the home page.
        </EmptyState>
      ) : (
        <section aria-labelledby="all-polls" className="flex flex-col gap-3">
          <h2 id="all-polls" className="type-title-large">All polls</h2>
          <ul className="flex flex-col gap-3">
            {polls.map((poll) => (
              <li key={poll.id}>
                <AdminPollCard poll={poll} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default function AdminPollsPage() {
  return (
    <>
      <AdminHeader title="Polls" description="Ask fans a question. Anyone with an account can vote once per poll." />
      <Suspense fallback={<LoadingCards />}>
        <Polls />
      </Suspense>
    </>
  );
}
