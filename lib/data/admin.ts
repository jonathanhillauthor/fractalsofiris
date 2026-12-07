import "server-only";
import { createClient } from "@/lib/supabase/server";
import { check } from "./errors";

// Admin-only reads. Row-level security (and the admin_stats function's own
// check) make these return nothing, or fail, for anyone else.

export async function getAdminStats() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_stats");
  check(error, "the dashboard numbers");
  const row = data?.[0];
  return {
    accounts: Number(row?.accounts ?? 0),
    publishedStories: Number(row?.published_stories ?? 0),
    draftStories: Number(row?.draft_stories ?? 0),
    unreadFeedback: Number(row?.unread_feedback ?? 0),
    openPolls: Number(row?.open_polls ?? 0),
  };
}

export async function getStoryForEdit(id: string) {
  const supabase = await createClient();
  const [{ data: story, error }, { data: body, error: bodyError }] = await Promise.all([
    supabase.from("stories").select("*").eq("id", id).maybeSingle(),
    supabase.from("story_bodies").select("content").eq("story_id", id).maybeSingle(),
  ]);
  check(error, "the story");
  check(bodyError, "the story text");
  return story ? { story, content: body?.content ?? "" } : null;
}

/** Recent notifications with what happened to their emails, newest first. */
export async function getSentNotifications() {
  const supabase = await createClient();
  const [{ data: notifications, error }, { data: log, error: logError }] = await Promise.all([
    supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(50),
    supabase.from("email_log").select("*").order("created_at", { ascending: false }).limit(200),
  ]);
  check(error, "the notifications");
  check(logError, "the email log");
  return (notifications ?? []).map((n) => ({ ...n, emails: (log ?? []).filter((l) => l.notification_id === n.id) }));
}
