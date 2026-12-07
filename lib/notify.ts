import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, NotificationKind } from "@/lib/database.types";

export type NewNotification = {
  kind: NotificationKind;
  title: string;
  body?: string;
  /** A path on this site, e.g. /stories/the-first-door */
  link?: string | null;
  /** Also email everyone who hasn't turned emails off. */
  email?: boolean;
};

/**
 * Tells every account about something new: a notification row (the popup and
 * the bell read it). Must be called with the admin's database client.
 * Returns a short message for the admin.
 */
export async function notifySubscribers(supabase: SupabaseClient<Database>, n: NewNotification) {
  const { data, error } = await supabase
    .from("notifications")
    .insert({
      kind: n.kind,
      title: n.title.slice(0, 200),
      body: (n.body ?? "").slice(0, 1000),
      link: n.link ?? null,
      email_requested: !!n.email,
    })
    .select("id")
    .single();
  if (error) return { ok: false, message: `The notification couldn't be saved: ${error.message}` };
  return { ok: true, id: data.id, message: "Subscribers were notified on the site." };
}
