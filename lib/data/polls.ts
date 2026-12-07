import "server-only";
import { cache } from "react";
import { buildPollViews, sortPolls, type PollView } from "@/lib/polls";
import { getCurrentUser } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { check } from "./errors";

/**
 * Polls with their options, vote totals and the viewer's own vote. Visitors and
 * fans get open and closed polls; the admin also gets drafts (row-level
 * security decides). Sorted: open (newest first), closed, drafts.
 */
export const getPolls = cache(async (): Promise<PollView[]> => {
  const supabase = await createClient();
  const user = await getCurrentUser();
  const [{ data: polls, error }, { data: options, error: optionsError }] = await Promise.all([
    supabase.from("polls").select("*"),
    supabase.from("poll_options").select("*"),
  ]);
  check(error, "the polls");
  check(optionsError, "the poll options");
  if (!polls?.length) return [];

  const ids = polls.map((p) => p.id);
  const [{ data: counts, error: countsError }, { data: mine, error: mineError }] = await Promise.all([
    supabase.rpc("get_poll_results", { poll_ids: ids }),
    user
      ? supabase.from("poll_votes").select("poll_id, option_id").eq("user_id", user.id)
      : Promise.resolve({ data: [], error: null }),
  ]);
  check(countsError, "the poll results");
  check(mineError, "your votes");

  return sortPolls(buildPollViews(polls, options ?? [], counts ?? [], mine ?? []));
});

/** The newest open poll, for the home page. */
export async function getNewestOpenPoll() {
  return (await getPolls()).find((p) => p.status === "open") ?? null;
}
