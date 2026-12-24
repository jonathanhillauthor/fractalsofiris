import "server-only";
import { createClient } from "@/lib/supabase/server";
import { check } from "./errors";

/**
 * All feedback, newest first, with the sender's account name if they have one
 * (admin only; row-level security returns nothing to others).
 */
export async function getFeedback() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("feedback").select("*").order("created_at", { ascending: false });
  check(error, "the feedback");
  const feedback = data ?? [];

  const senders = [...new Set(feedback.flatMap((f) => (f.user_id ? [f.user_id] : [])))];
  const names = new Map<string, string | null>();
  if (senders.length > 0) {
    const { data: profiles, error: namesError } = await supabase.rpc("get_public_profiles", { user_ids: senders });
    check(namesError, "the senders' names");
    for (const p of profiles ?? []) names.set(p.id, p.display_name);
  }
  return feedback.map((f) => ({ ...f, accountName: (f.user_id && names.get(f.user_id)) || null }));
}

export type FeedbackWithName = Awaited<ReturnType<typeof getFeedback>>[number];
