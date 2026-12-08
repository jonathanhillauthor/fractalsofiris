"use server";

import { refresh } from "next/cache";
import { dbMessage, requireAdmin, text, type ActionState } from "@/lib/admin";
import { moveRow } from "@/lib/admin-order";
import { slugify, SLUG_PATTERN } from "@/lib/slug";

function validate(title: string, description: string) {
  if (!title || title.length > 100) return "The title must be 1 to 100 characters.";
  if (description.length > 1000) return "The description must be 1000 characters or fewer.";
  return null;
}

export async function createStoryline(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const worldId = text(formData, "world_id");
  const title = text(formData, "title");
  const description = text(formData, "description");
  const problem = validate(title, description);
  if (problem) return { error: problem };

  const { data: siblings } = await supabase.from("storylines").select("position").eq("world_id", worldId);
  const position = Math.max(-1, ...(siblings ?? []).map((s) => s.position)) + 1;
  const { error } = await supabase
    .from("storylines")
    .insert({ world_id: worldId, title, description: description || null, slug: slugify(title), position });
  if (error) return { error: dbMessage(error) };
  refresh();
  return { message: `Added “${title}”. It appears to readers once it has a published story.` };
}

export async function updateStoryline(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  const title = text(formData, "title");
  const description = text(formData, "description");
  const slug = text(formData, "slug").toLowerCase();
  const problem = validate(title, description);
  if (problem) return { error: problem };
  if (!SLUG_PATTERN.test(slug)) return { error: "The web address may only use lowercase letters, numbers and dashes." };

  const { error } = await supabase
    .from("storylines")
    .update({ title, description: description || null, slug })
    .eq("id", id);
  if (error) return { error: dbMessage(error) };
  refresh();
  return { message: "Saved." };
}

export async function moveStoryline(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  const direction = text(formData, "direction") === "up" ? "up" : "down";
  const { data: line } = await supabase.from("storylines").select("world_id").eq("id", id).single();
  if (!line) return { error: "That storyline no longer exists." };
  const { data: siblings } = await supabase
    .from("storylines")
    .select("id")
    .eq("world_id", line.world_id)
    .order("position")
    .order("created_at");
  const error = await moveRow(supabase, "storylines", (siblings ?? []).map((s) => s.id), id, direction);
  if (error) return { error: dbMessage(error) };
  refresh();
  return {};
}

export async function deleteStoryline(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  // Deleting a storyline also deletes its stories (and their text): the
  // database's "on delete cascade" rule.
  const { error, count } = await supabase.from("storylines").delete({ count: "exact" }).eq("id", id);
  if (error) return { error: dbMessage(error) };
  if (!count) return { error: "Nothing was deleted." };
  refresh();
  return { message: "Storyline removed." };
}
