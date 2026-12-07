import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { moveInList } from "./reorder";

type Ordered = "storylines" | "stories" | "home_excerpts" | "poll_options";

/** Saves a new order: position 0, 1, 2, ... for the ids given. */
export async function saveOrder(supabase: SupabaseClient<Database>, table: Ordered, ids: string[]) {
  const results = await Promise.all(
    ids.map((id, position) => supabase.from(table).update({ position }).eq("id", id)),
  );
  return results.find((r) => r.error)?.error ?? null;
}

/** Moves one row up or down among its siblings (given in current order). */
export async function moveRow(
  supabase: SupabaseClient<Database>,
  table: Ordered,
  siblingIds: string[],
  id: string,
  direction: "up" | "down",
) {
  const order = moveInList(siblingIds, id, direction);
  if (!order) return null;
  return saveOrder(supabase, table, order);
}
