"use server";

import { refresh } from "next/cache";
import { getCurrentUser } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

export type VoteState = { error?: string };

// Records a vote. The database allows one vote per person per poll, and only
// while the poll is open (row-level security), so this can't be cheated by
// sending the form twice.
export async function votePoll(_prev: VoteState, formData: FormData): Promise<VoteState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in to vote." };
  const pollId = String(formData.get("poll_id") ?? "");
  const optionId = String(formData.get("option_id") ?? "");
  if (!pollId || !optionId) return { error: "Please choose an answer." };

  const supabase = await createClient();
  const { error } = await supabase.from("poll_votes").insert({ poll_id: pollId, option_id: optionId, user_id: user.id });
  if (error) {
    if (error.code === "23505") return { error: "You've already voted in this poll." };
    if (error.code === "42501") return { error: "This poll is closed." };
    console.error("Voting failed:", error.message);
    return { error: "Sorry, your vote couldn't be saved. Please try again." };
  }
  refresh();
  return {};
}
