"use server";

import { refresh } from "next/cache";
import { dbMessage, requireAdmin, text, type ActionState } from "@/lib/admin";
import { moveRow } from "@/lib/admin-order";

export async function addExcerpt(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const storyId = text(formData, "story_id");
  const excerpt = String(formData.get("excerpt") ?? "").trim();
  if (!storyId) return { error: "Please choose a story." };
  if (!excerpt || excerpt.length > 3000) return { error: "The excerpt must be 1 to 3000 characters." };
  const { data: existing } = await supabase.from("home_excerpts").select("position");
  const position = Math.max(-1, ...(existing ?? []).map((e) => e.position)) + 1;
  const { error } = await supabase.from("home_excerpts").insert({ story_id: storyId, excerpt, position });
  if (error) return { error: dbMessage(error) };
  refresh();
  return { message: "Excerpt added to the home page." };
}

export async function updateExcerpt(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const excerpt = String(formData.get("excerpt") ?? "").trim();
  if (!excerpt || excerpt.length > 3000) return { error: "The excerpt must be 1 to 3000 characters." };
  const { error } = await supabase.from("home_excerpts").update({ excerpt }).eq("id", text(formData, "id"));
  if (error) return { error: dbMessage(error) };
  refresh();
  return { message: "Saved." };
}

export async function toggleExcerpt(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const active = text(formData, "active") === "true";
  const { error } = await supabase.from("home_excerpts").update({ is_active: active }).eq("id", text(formData, "id"));
  if (error) return { error: dbMessage(error) };
  refresh();
  return { message: active ? "Shown on the home page." : "Hidden from the home page." };
}

export async function moveExcerpt(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("home_excerpts").select("id").order("position").order("created_at");
  const direction = text(formData, "direction") === "up" ? "up" : "down";
  const error = await moveRow(supabase, "home_excerpts", (data ?? []).map((e) => e.id), text(formData, "id"), direction);
  if (error) return { error: dbMessage(error) };
  refresh();
  return {};
}

export async function deleteExcerpt(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("home_excerpts").delete().eq("id", text(formData, "id"));
  if (error) return { error: dbMessage(error) };
  refresh();
  return { message: "Excerpt deleted." };
}
