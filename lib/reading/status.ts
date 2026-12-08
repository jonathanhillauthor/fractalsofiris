// Turning a story_progress row into what pages show. Pure functions (safe in
// the browser too), tested in status.test.ts.

import type { Tables } from "@/lib/database.types";
import type { ReadingPosition } from "./position";

export type StoryProgressRow = Tables<"story_progress">;

/** The small icons on a story card (signed-in readers only). */
export type CardStatus = {
  saved: boolean;
  bookmarked: boolean;
  finished: boolean;
  /** 0 to 1 when they're part-way through (bookmark or automatic position), else null. */
  progress: number | null;
};

export const EMPTY_STATUS: CardStatus = { saved: false, bookmarked: false, finished: false, progress: null };

export function manualPosition(row: StoryProgressRow | null | undefined): ReadingPosition | null {
  if (!row || row.manual_block_index === null || row.manual_progress === null) return null;
  return {
    blockIndex: row.manual_block_index,
    charOffset: row.manual_char_offset ?? 0,
    snippet: row.manual_snippet ?? "",
    progress: row.manual_progress,
  };
}

export function autoPosition(row: StoryProgressRow | null | undefined): ReadingPosition | null {
  if (!row || row.auto_block_index === null || row.auto_progress === null) return null;
  return {
    blockIndex: row.auto_block_index,
    charOffset: row.auto_char_offset ?? 0,
    snippet: row.auto_snippet ?? "",
    progress: row.auto_progress,
  };
}

/** In progress = has a bookmark or automatic position and isn't finished. */
export function isInProgress(row: StoryProgressRow) {
  return !row.finished_at && (manualPosition(row) !== null || autoPosition(row) !== null);
}

/**
 * "Never read" (for a later filter): no row at all, or a row that was only
 * opened (or saved) with no position and not finished.
 */
export function isNeverRead(row: StoryProgressRow | null | undefined) {
  return !row || (!row.finished_at && !manualPosition(row) && !autoPosition(row));
}

export function cardStatus(row: StoryProgressRow | null | undefined): CardStatus {
  if (!row) return EMPTY_STATUS;
  const finished = !!row.finished_at;
  const manual = manualPosition(row);
  const auto = autoPosition(row);
  return {
    saved: !!row.saved_at,
    bookmarked: manual !== null,
    finished,
    progress: finished ? null : (manual ?? auto)?.progress ?? null,
  };
}

/** Screen-reader text for a card's icons, e.g. "Saved, Bookmarked". Empty when there are none. */
export function statusLabel(status: CardStatus) {
  return [status.saved && "Saved", status.bookmarked && "Bookmarked", status.finished && "Finished"]
    .filter(Boolean)
    .join(", ");
}

type ManualColumns = Pick<
  StoryProgressRow,
  "manual_block_index" | "manual_char_offset" | "manual_snippet" | "manual_progress" | "manual_set_at"
>;
type AutoColumns = Pick<
  StoryProgressRow,
  "auto_block_index" | "auto_char_offset" | "auto_snippet" | "auto_progress" | "auto_updated_at"
>;

/** Columns that hold a position, for writing one (null clears it). */
export function positionColumns(kind: "manual", position: ReadingPosition | null): ManualColumns;
export function positionColumns(kind: "auto", position: ReadingPosition | null): AutoColumns;
export function positionColumns(kind: "manual" | "auto", position: ReadingPosition | null): ManualColumns | AutoColumns {
  const at = new Date().toISOString();
  if (kind === "manual") {
    return {
      manual_block_index: position?.blockIndex ?? null,
      manual_char_offset: position ? position.charOffset : null,
      manual_snippet: position?.snippet ?? null,
      manual_progress: position?.progress ?? null,
      manual_set_at: position ? at : null,
    };
  }
  return {
    auto_block_index: position?.blockIndex ?? null,
    auto_char_offset: position ? position.charOffset : null,
    auto_snippet: position?.snippet ?? null,
    auto_progress: position?.progress ?? null,
    auto_updated_at: position ? at : null,
  };
}
