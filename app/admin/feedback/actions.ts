"use server";

import { refresh } from "next/cache";
import { dbMessage, requireAdmin, text, type ActionState } from "@/lib/admin";
import type { FeedbackStatus } from "@/lib/database.types";

const STATUSES: FeedbackStatus[] = ["new", "read", "archived"];

export async function setFeedbackStatus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const status = text(formData, "status") as FeedbackStatus;
  if (!STATUSES.includes(status)) return { error: "Unknown status." };
  const { error } = await supabase.from("feedback").update({ status }).eq("id", text(formData, "id"));
  if (error) return { error: dbMessage(error) };
  refresh();
  return {};
}

export async function deleteFeedback(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("feedback").delete().eq("id", text(formData, "id"));
  if (error) return { error: dbMessage(error) };
  refresh();
  return { message: "Deleted." };
}
