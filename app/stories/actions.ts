"use server";

import { DatabaseNotReadyError } from "@/lib/data/errors";
import {
  answerMovePrompt,
  clearManualBookmark,
  finishStory,
  getStoryProgress,
  NotSignedInError,
  setManualBookmark,
  setSaved,
  unfinishStory,
  type FinishSnapshot,
} from "@/lib/reading/progress";
import { autoPosition, manualPosition } from "@/lib/reading/status";
import { isUuid, parsePosition } from "@/lib/reading/validate";

// Reader actions for the signed-in reader's own progress: bookmarks, the
// answer to "Move your bookmark to where you left off?", saving (star) and
// finishing. The database only lets people change their own rows (row-level
// security), and every input is checked here first.

export type ReadingResult = { ok: true } | { ok: false; error: string };

async function run(work: () => Promise<void>): Promise<ReadingResult> {
  try {
    await work();
    return { ok: true };
  } catch (e) {
    if (e instanceof NotSignedInError) return { ok: false, error: e.message };
    if (e instanceof DatabaseNotReadyError) return { ok: false, error: "Bookmarks aren't set up yet." };
    console.error("Reading progress action failed:", (e as Error).message);
    return { ok: false, error: "Sorry, that couldn't be saved. Please try again." };
  }
}

const invalid = { ok: false, error: "Something went wrong. Please reload the page." } as const;

export async function setBookmarkAction(storyId: unknown, position: unknown): Promise<ReadingResult> {
  const pos = parsePosition(position);
  if (!isUuid(storyId) || !pos) return invalid;
  return run(() => setManualBookmark(storyId, pos));
}

export async function removeBookmarkAction(storyId: unknown): Promise<ReadingResult> {
  if (!isUuid(storyId)) return invalid;
  return run(() => clearManualBookmark(storyId));
}

/** `move`: copy `position` (where they left off) into the manual bookmark. */
export async function answerMovePromptAction(storyId: unknown, move: unknown, position?: unknown): Promise<ReadingResult> {
  const pos = position === undefined ? undefined : parsePosition(position);
  if (!isUuid(storyId) || typeof move !== "boolean" || pos === null || (move && !pos)) return invalid;
  return run(() => answerMovePrompt(storyId, move, pos));
}

/** Stars (saved = true) or un-stars a story. */
export async function setSavedAction(storyId: unknown, saved: unknown): Promise<ReadingResult> {
  if (!isUuid(storyId) || typeof saved !== "boolean") return invalid;
  return run(() => setSaved(storyId, saved));
}

/**
 * Marks a story finished and clears its bookmarks. Returns what was cleared,
 * so "Undo" can put it back.
 */
export async function finishStoryAction(
  storyId: unknown,
): Promise<{ ok: true; snapshot: FinishSnapshot } | { ok: false; error: string }> {
  if (!isUuid(storyId)) return invalid;
  let snapshot: FinishSnapshot = { manual: null, auto: null };
  const result = await run(async () => {
    const row = await getStoryProgress(storyId);
    snapshot = { manual: manualPosition(row), auto: autoPosition(row) };
    await finishStory(storyId);
  });
  return result.ok ? { ok: true, snapshot } : result;
}

/** Marks a story not finished. `restore` (from Undo) puts its bookmarks back. */
export async function unfinishStoryAction(storyId: unknown, restore?: unknown): Promise<ReadingResult> {
  if (!isUuid(storyId)) return invalid;
  let snapshot: FinishSnapshot | undefined;
  if (restore !== undefined) {
    const r = restore as Record<string, unknown> | null;
    if (!r || typeof r !== "object") return invalid;
    const manual = r.manual === null ? null : parsePosition(r.manual);
    const auto = r.auto === null ? null : parsePosition(r.auto);
    if ((r.manual !== null && !manual) || (r.auto !== null && !auto)) return invalid;
    snapshot = { manual, auto };
  }
  return run(() => unfinishStory(storyId, snapshot));
}
