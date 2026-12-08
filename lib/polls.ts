import type { PollStatus, Tables } from "@/lib/database.types";

export const MIN_POLL_OPTIONS = 2;
export const MAX_POLL_OPTIONS = 6;

export type PollOptionResult = { id: string; label: string; votes: number; percent: number };

export type PollView = {
  id: string;
  question: string;
  status: PollStatus;
  openedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  options: PollOptionResult[];
  totalVotes: number;
  /** The option the current viewer voted for, if any. */
  myVote: string | null;
};

/**
 * Whole-number percentages that always add up to 100 (when anyone has voted),
 * using the largest-remainder method: 1/3, 1/3, 1/3 -> 34, 33, 33.
 */
export function percentages(votes: number[]): number[] {
  const total = votes.reduce((a, b) => a + b, 0);
  if (total === 0) return votes.map(() => 0);
  const exact = votes.map((v) => (v / total) * 100);
  const result = exact.map(Math.floor);
  let left = 100 - result.reduce((a, b) => a + b, 0);
  const byRemainder = exact
    .map((e, i) => ({ i, rem: e - Math.floor(e) }))
    .sort((a, b) => b.rem - a.rem || a.i - b.i);
  for (const { i } of byRemainder) {
    if (left <= 0) break;
    result[i] += 1;
    left -= 1;
  }
  return result;
}

/** Puts polls, their options, vote totals and the viewer's own votes together. */
export function buildPollViews(
  polls: Tables<"polls">[],
  options: Tables<"poll_options">[],
  counts: { poll_id: string; option_id: string; votes: number }[],
  myVotes: { poll_id: string; option_id: string }[],
): PollView[] {
  return polls.map((poll) => {
    const own = options.filter((o) => o.poll_id === poll.id).sort((a, b) => a.position - b.position);
    const votes = own.map((o) => Number(counts.find((c) => c.option_id === o.id)?.votes ?? 0));
    const percents = percentages(votes);
    return {
      id: poll.id,
      question: poll.question,
      status: poll.status,
      openedAt: poll.opened_at,
      closedAt: poll.closed_at,
      createdAt: poll.created_at,
      options: own.map((o, i) => ({ id: o.id, label: o.label, votes: votes[i], percent: percents[i] })),
      totalVotes: votes.reduce((a, b) => a + b, 0),
      myVote: myVotes.find((v) => v.poll_id === poll.id)?.option_id ?? null,
    };
  });
}

/** Open polls first (newest opened first), then closed ones, then drafts. */
export function sortPolls<T extends { status: PollStatus; openedAt: string | null; createdAt: string }>(polls: T[]) {
  const rank = { open: 0, closed: 1, draft: 2 } as const;
  return [...polls].sort(
    (a, b) =>
      rank[a.status] - rank[b.status] ||
      (b.openedAt ?? b.createdAt).localeCompare(a.openedAt ?? a.createdAt),
  );
}

/** Cleans the option fields from the admin form: trimmed, no blanks, no repeats. */
export function cleanPollOptions(raw: string[]) {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const r of raw) {
    const label = r.trim();
    if (!label || seen.has(label.toLowerCase())) continue;
    seen.add(label.toLowerCase());
    result.push(label);
  }
  return result;
}
