"use server";

import { refresh } from "next/cache";
import { dbMessage, requireAdmin, text, type ActionState } from "@/lib/admin";
import { notifySubscribers } from "@/lib/notify";

export async function sendAnnouncement(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const title = text(formData, "title");
  const body = text(formData, "body");
  let link = text(formData, "link");
  const email = formData.get("email") === "on";

  if (!title || title.length > 200) return { error: "The title must be 1 to 200 characters." };
  if (body.length > 1000) return { error: "The message can be up to 1000 characters." };
  if (link) {
    // Accept a full address on this site too, and keep just the path.
    try {
      const url = new URL(link, "https://placeholder.invalid");
      link = url.pathname + url.search + url.hash;
    } catch {
      return { error: "The link should be a page on this site, e.g. /library" };
    }
    if (!/^\/[^/]/.test(link) || link.length > 300) return { error: "The link should be a page on this site, e.g. /library" };
  }

  const result = await notifySubscribers(supabase, { kind: "announcement", title, body, link: link || null, email });
  if (!result.ok) return { error: result.message };
  refresh();
  return { message: `Announcement sent. ${result.message}` };
}

export async function deleteNotification(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("notifications").delete().eq("id", text(formData, "id"));
  if (error) return { error: dbMessage(error) };
  refresh();
  return { message: "Removed from the site. (Emails already sent can't be recalled.)" };
}
