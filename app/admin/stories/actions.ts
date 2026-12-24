"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { dbMessage, requireAdmin, text, type ActionState } from "@/lib/admin";
import { moveRow } from "@/lib/admin-order";
import { countWords } from "@/lib/config";
import { importStoryFile } from "@/lib/import";
import { plainTextToHtml } from "@/lib/import/plain-text";
import { notifySubscribers } from "@/lib/notify";
import { slugify, SLUG_PATTERN } from "@/lib/slug";
import { sanitizeStoryHtml } from "@/lib/story-html";

type Admin = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

// A web address not used by another story: "the-door", "the-door-2", ...
async function uniqueSlug(supabase: Admin, base: string, exceptId?: string) {
  const { data } = await supabase.from("stories").select("id, slug").like("slug", `${base}%`);
  const taken = new Set((data ?? []).filter((s) => s.id !== exceptId).map((s) => s.slug));
  if (!taken.has(base)) return base;
  for (let i = 2; ; i++) if (!taken.has(`${base}-${i}`)) return `${base}-${i}`;
}

function validate(title: string, summary: string) {
  if (!title || title.length > 200) return "The title must be 1 to 200 characters.";
  if (summary.length > 600) return "The summary must be 600 characters or fewer.";
  return null;
}

/** The year field: a number, empty (null), or a problem. */
function parseYear(formData: FormData): { year?: number | null; error?: string } {
  if (!formData.has("year")) return {}; // the form didn't offer it
  const value = text(formData, "year");
  if (!value) return { year: null };
  const year = Number(value);
  if (!Number.isFinite(year) || Math.abs(year) > 999999) return { error: "The year must be a number, like 12 or 12.5." };
  return { year: Math.round(year * 100) / 100 };
}

/** Makes a story's suggested pre-reads match the form. Returns a problem, or null. */
async function savePrereads(supabase: Admin, storyId: string, formData: FormData) {
  if (!formData.has("has_prereads")) return null;
  const chosen = [...new Set(formData.getAll("prereads").map(String))].filter((id) => id !== storyId);
  if (chosen.length > 0) {
    const rows = chosen.map((preread_id, position) => ({ story_id: storyId, preread_id, position }));
    const { error } = await supabase.from("story_prereads").upsert(rows);
    if (error) return error.message;
  }
  const { data: current, error: readError } = await supabase.from("story_prereads").select("preread_id").eq("story_id", storyId);
  if (readError) return readError.message;
  const removed = current.map((r) => r.preread_id).filter((id) => !chosen.includes(id));
  if (removed.length > 0) {
    const { error } = await supabase.from("story_prereads").delete().eq("story_id", storyId).in("preread_id", removed);
    if (error) return error.message;
  }
  return null;
}

export type ImportState = ActionState & { html?: string; warnings?: string[] };

/** Converts an uploaded .docx or .pdf into story text. Nothing is saved yet. */
export async function importStoryText(formData: FormData): Promise<ImportState> {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Please choose a .docx or .pdf file." };
  try {
    const { html, warnings } = await importStoryFile(file);
    if (!html) return { error: warnings[0] ?? "No text was found in that file." };
    return { html, warnings, message: `Imported ${countWords(html).toLocaleString("en-US")} words from ${file.name}.` };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "That file couldn't be read." };
  }
}

export async function createStory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const storylineId = text(formData, "storyline_id");
  const title = text(formData, "title");
  const summary = text(formData, "summary");
  const problem = validate(title, summary);
  if (problem) return { error: problem };
  const { year, error: yearError } = parseYear(formData);
  if (yearError) return { error: yearError };

  // The text can come from a file, from pasted text, or be added later.
  let html = "";
  const warnings: string[] = [];
  const file = formData.get("file");
  if (file instanceof File && file.size > 0) {
    try {
      const result = await importStoryFile(file);
      html = result.html;
      warnings.push(...result.warnings);
    } catch (e) {
      return { error: e instanceof Error ? e.message : "That file couldn't be read." };
    }
  } else {
    html = sanitizeStoryHtml(plainTextToHtml(String(formData.get("pasted") ?? "")));
  }

  const { data: siblings } = await supabase.from("stories").select("position").eq("storyline_id", storylineId);
  const position = Math.max(-1, ...(siblings ?? []).map((s) => s.position)) + 1;
  const slug = await uniqueSlug(supabase, slugify(title, 100));

  const { data: story, error } = await supabase
    .from("stories")
    .insert({ storyline_id: storylineId, title, summary, slug, position, word_count: countWords(html), status: "draft", year })
    .select("id")
    .single();
  if (error) return { error: dbMessage(error) };

  const { error: bodyError } = await supabase.from("story_bodies").insert({ story_id: story.id, content: html });
  if (bodyError) return { error: `The story was created but its text couldn't be saved: ${bodyError.message}` };
  const prereadProblem = await savePrereads(supabase, story.id, formData);
  if (prereadProblem) warnings.push(`The suggested pre-reads couldn't be saved: ${prereadProblem}`);

  redirect(`/admin/stories/${story.id}?created=1${warnings.length ? "&warn=" + encodeURIComponent(warnings.join(" ")) : ""}`);
}

export async function saveStory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  const title = text(formData, "title");
  const summary = text(formData, "summary");
  const storylineId = text(formData, "storyline_id");
  const slug = text(formData, "slug").toLowerCase();
  const problem = validate(title, summary);
  if (problem) return { error: problem };
  const { year, error: yearError } = parseYear(formData);
  if (yearError) return { error: yearError };
  if (!SLUG_PATTERN.test(slug)) return { error: "The web address may only use lowercase letters, numbers and dashes." };

  const html = sanitizeStoryHtml(String(formData.get("content") ?? ""));
  const words = countWords(html);

  const { error } = await supabase
    .from("stories")
    .update({ title, summary, storyline_id: storylineId, slug, word_count: words, year })
    .eq("id", id);
  if (error) return { error: dbMessage(error) };
  const { error: bodyError } = await supabase.from("story_bodies").upsert({ story_id: id, content: html });
  if (bodyError) return { error: `The details were saved, but not the text: ${bodyError.message}` };
  const prereadProblem = await savePrereads(supabase, id, formData);
  if (prereadProblem) return { error: `The story was saved, but not its pre-reads: ${prereadProblem}` };

  refresh();
  return { message: `Saved (${words.toLocaleString("en-US")} words).` };
}

export async function publishStory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  const accessLevel = text(formData, "access_level");
  const notify = formData.get("notify") === "on";

  const { data: level } = await supabase.from("access_levels").select("key, name").eq("key", accessLevel).maybeSingle();
  if (!level) return { error: "Please choose who can read this story." };

  const { data: current } = await supabase.from("stories").select("status, published_at, word_count").eq("id", id).single();
  if (!current) return { error: "That story no longer exists." };
  if (current.word_count === 0) return { error: "This story has no text yet. Add the text and save before publishing." };

  const { data: story, error } = await supabase
    .from("stories")
    .update({ status: "published", access_level: level.key, published_at: current.published_at ?? new Date().toISOString() })
    .eq("id", id)
    .select("title, summary, slug")
    .single();
  if (error) return { error: dbMessage(error) };

  let note = "";
  if (notify && current.status !== "published") {
    const result = await notifySubscribers(supabase, {
      kind: "story",
      title: `New story: ${story.title}`,
      body: story.summary,
      link: `/stories/${story.slug}`,
      email: true,
    });
    note = ` ${result.message}`;
  }
  refresh();
  return {
    message:
      current.status === "published"
        ? `Updated: readable by “${level.name}”.`
        : `Published for “${level.name}”.${note}`,
  };
}

export async function unpublishStory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("stories").update({ status: "draft" }).eq("id", text(formData, "id"));
  if (error) return { error: dbMessage(error) };
  refresh();
  return { message: "Moved back to drafts. Readers can no longer see it." };
}

export async function moveStory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const id = text(formData, "id");
  const direction = text(formData, "direction") === "up" ? "up" : "down";
  const { data: story } = await supabase.from("stories").select("storyline_id").eq("id", id).single();
  if (!story) return { error: "That story no longer exists." };
  const { data: siblings } = await supabase
    .from("stories")
    .select("id")
    .eq("storyline_id", story.storyline_id)
    .order("position")
    .order("created_at");
  const error = await moveRow(supabase, "stories", (siblings ?? []).map((s) => s.id), id, direction);
  if (error) return { error: dbMessage(error) };
  refresh();
  return {};
}

export async function deleteStory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin();
  const { error, count } = await supabase.from("stories").delete({ count: "exact" }).eq("id", text(formData, "id"));
  if (error) return { error: dbMessage(error) };
  if (!count) return { error: "Nothing was deleted." };
  refresh();
  return { message: "Story deleted." };
}

/** Delete from the edit page, then go back to the list. */
export async function deleteStoryAndReturn(prev: ActionState, formData: FormData): Promise<ActionState> {
  const result = await deleteStory(prev, formData);
  if (result.error) return result;
  redirect("/admin/stories");
}
