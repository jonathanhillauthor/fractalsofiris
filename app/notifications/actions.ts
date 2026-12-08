"use server";

import { refresh } from "next/cache";
import { getCurrentUser } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Marks notifications as seen for the signed-in person (when the popup or bell list closes). */
export async function markNotificationsSeen(ids: string[]) {
  const user = await getCurrentUser();
  if (!user) return;
  const valid = [...new Set(ids)].filter((id) => UUID.test(id)).slice(0, 50);
  if (!valid.length) return;
  const supabase = await createClient();
  // "Ignore duplicates": marking something seen twice is fine.
  const { error } = await supabase
    .from("notification_reads")
    .upsert(valid.map((id) => ({ notification_id: id, user_id: user.id })), {
      onConflict: "notification_id,user_id",
      ignoreDuplicates: true,
    });
  if (error) console.error("Marking notifications seen failed:", error.message);
  refresh();
}
