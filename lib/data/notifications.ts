import "server-only";
import { getCurrentUser } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { check } from "./errors";

export type NotificationItem = {
  id: string;
  kind: "story" | "poll" | "announcement";
  title: string;
  body: string;
  link: string | null;
  createdAt: string;
  unread: boolean;
};

/** How many recent notifications the bell lists. */
const LIST_LIMIT = 20;

/**
 * The signed-in person's recent notifications, newest first, with unread ones
 * marked. Only notifications sent after they joined count, so a new fan isn't
 * greeted with the whole history.
 */
export async function getMyNotifications(): Promise<{ items: NotificationItem[]; unreadCount: number } | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  const supabase = await createClient();

  const { data: profile } = await supabase.from("profiles").select("created_at").eq("id", user.id).maybeSingle();
  let query = supabase.from("notifications").select("id, kind, title, body, link, created_at").order("created_at", { ascending: false }).limit(LIST_LIMIT);
  if (profile?.created_at) query = query.gte("created_at", profile.created_at);

  const { data: notifications, error } = await query;
  check(error, "your notifications");
  if (!notifications?.length) return { items: [], unreadCount: 0 };

  const { data: reads, error: readsError } = await supabase
    .from("notification_reads")
    .select("notification_id")
    .eq("user_id", user.id)
    .in("notification_id", notifications.map((n) => n.id));
  check(readsError, "your notifications");
  const seen = new Set((reads ?? []).map((r) => r.notification_id));

  const items = notifications.map((n) => ({
    id: n.id,
    kind: n.kind,
    title: n.title,
    body: n.body,
    link: n.link,
    createdAt: n.created_at,
    unread: !seen.has(n.id),
  }));
  return { items, unreadCount: items.filter((i) => i.unread).length };
}
