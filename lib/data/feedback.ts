import "server-only";
import { createClient } from "@/lib/supabase/server";
import { check } from "./errors";

/** All feedback, newest first (admin only; row-level security returns nothing to others). */
export async function getFeedback() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("feedback").select("*").order("created_at", { ascending: false });
  check(error, "the feedback");
  return data ?? [];
}
