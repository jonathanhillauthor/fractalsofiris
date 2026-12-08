"use server";

import { DatabaseNotReadyError } from "@/lib/data/errors";
import {
  answerMovePrompt,
  clearManualBookmark,
  NotSignedInError,
  setManualBookmark,
} from "@/lib/reading/progress";
import { isUuid, parsePosition } from "@/lib/reading/validate";

// Reader actions for the signed-in reader's own progress: bookmarks, and the
// answer to "Move your bookmark to where you left off?". The database only
// lets people change their own rows (row-level security), and every input is
// checked here first.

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

const invalid: ReadingResult = { ok: false, error: "Something went wrong. Please reload the page." };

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
