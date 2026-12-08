import "server-only";
import { cache } from "react";
import { check } from "@/lib/data/errors";
import { getCurrentUser } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import type { ReadingPosition } from "./position";
import { positionColumns, type StoryProgressRow } from "./status";

// Reading progress for the signed-in reader: bookmarks, automatic position,
// saved (star) and finished (check). Every query runs as the reader, and the
// database's row-level security only ever returns or changes their own rows.
// Nothing here queries the database for signed-out visitors.

export type { StoryProgressRow } from "./status";

export class NotSignedInError extends Error {
  constructor() {
    super("Please sign in to keep track of your reading.");
    this.name = "NotSignedInError";
  }
}

async function reader() {
  const user = await getCurrentUser();
  if (!user) throw new NotSignedInError();
  return { userId: user.id, supabase: await createClient() };
}

/** Progress for one story, or null (signed out, or nothing saved yet). */
export const getStoryProgress = cache(async (storyId: string): Promise<StoryProgressRow | null> => {
  const user = await getCurrentUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("story_progress")
    .select("*")
    .eq("user_id", user.id)
    .eq("story_id", storyId)
    .maybeSingle();
  check(error, "your reading progress");
  return data;
});

/** Progress for many stories in one query (for story cards), keyed by story id. */
export async function getProgressForStories(storyIds: string[]): Promise<Map<string, StoryProgressRow>> {
  const user = await getCurrentUser();
  if (!user || storyIds.length === 0) return new Map();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("story_progress")
    .select("*")
    .eq("user_id", user.id)
    .in("story_id", [...new Set(storyIds)]);
  check(error, "your reading progress");
  return new Map(data.map((row) => [row.story_id, row]));
}

/** All of the reader's rows, newest opened first (for My Library). */
export const getMyProgress = cache(async (): Promise<StoryProgressRow[]> => {
  const user = await getCurrentUser();
  if (!user) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("story_progress")
    .select("*")
    .eq("user_id", user.id)
    .order("last_opened_at", { ascending: false });
  check(error, "your reading progress");
  return data;
});

// Insert the row if it's missing, otherwise change only the given columns.
async function upsert(storyId: string, columns: Partial<StoryProgressRow>) {
  const { userId, supabase } = await reader();
  const { error } = await supabase
    .from("story_progress")
    .upsert({ user_id: userId, story_id: storyId, ...columns }, { onConflict: "user_id,story_id" });
  check(error, "your reading progress");
}

// Change an existing row only (nothing to do if there isn't one).
async function update(storyId: string, columns: Partial<StoryProgressRow>) {
  const { userId, supabase } = await reader();
  const { error } = await supabase
    .from("story_progress")
    .update(columns)
    .eq("user_id", userId)
    .eq("story_id", storyId);
  check(error, "your reading progress");
}

/** Sets (or moves) the one manual bookmark. Clears any pending "move your bookmark?" question. */
export async function setManualBookmark(storyId: string, position: ReadingPosition) {
  await upsert(storyId, { ...positionColumns("manual", position), prompt_pending: false });
}

export async function clearManualBookmark(storyId: string) {
  await update(storyId, { ...positionColumns("manual", null), prompt_pending: false });
}

/**
 * Saves the automatic "where you left off" position. Always stored, even with
 * a manual bookmark (it's needed to tell whether they read well past it).
 * `promptPending`: they left a good distance past the manual bookmark without
 * being asked, so ask next time.
 */
export async function saveAutoPosition(storyId: string, position: ReadingPosition, promptPending = false) {
  await upsert(storyId, {
    ...positionColumns("auto", position),
    prompt_pending: promptPending,
    last_opened_at: new Date().toISOString(),
  });
}

/** Notes that the reader opened the story (for sorting Continue reading). */
export async function markOpened(storyId: string) {
  await upsert(storyId, { last_opened_at: new Date().toISOString() });
}

/** Stars or un-stars a story (saved to My Library). */
export async function setSaved(storyId: string, saved: boolean) {
  if (saved) await upsert(storyId, { saved_at: new Date().toISOString() });
  else await update(storyId, { saved_at: null });
}

/** Flips the star; returns the new state. */
export async function toggleSaved(storyId: string) {
  const current = await getStoryProgress(storyId);
  const saved = !current?.saved_at;
  await setSaved(storyId, saved);
  return saved;
}

/** The parts of a row that finishing clears, so Undo can put them back. */
export type FinishSnapshot = { manual: ReadingPosition | null; auto: ReadingPosition | null };

/** Marks the story finished and clears its bookmarks and pending question. */
export async function finishStory(storyId: string) {
  await upsert(storyId, {
    finished_at: new Date().toISOString(),
    ...positionColumns("manual", null),
    ...positionColumns("auto", null),
    prompt_pending: false,
  });
}

/** Marks the story not finished; `restore` puts back the bookmarks it had (Undo). */
export async function unfinishStory(storyId: string, restore?: FinishSnapshot) {
  await update(storyId, {
    finished_at: null,
    ...(restore ? { ...positionColumns("manual", restore.manual), ...positionColumns("auto", restore.auto) } : {}),
  });
}

/**
 * Answers "Move your bookmark to where you left off?": `move` copies the
 * automatic position into the manual bookmark. Either way the question is cleared.
 */
export async function answerMovePrompt(storyId: string, move: boolean, position?: ReadingPosition) {
  await update(storyId, {
    ...(move && position ? positionColumns("manual", position) : {}),
    prompt_pending: false,
  });
}
