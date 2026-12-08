// Sorting a reader's story_progress rows into My Library's sections. Pure,
// tested in my-library-lists.test.ts.

import { isInProgress, type StoryProgressRow } from "./status";

export type MyLibraryLists = {
  /** Bookmark or automatic position, not finished; newest opened first. */
  continueReading: StoryProgressRow[];
  /** Starred; newest saved first. */
  saved: StoryProgressRow[];
  /** Finished; newest finished first. */
  finished: StoryProgressRow[];
};

/**
 * `visible(storyId)` says whether the story may be listed: published and
 * readable by this reader. Stories that became locked or unpublished are left out.
 */
export function sortMyLibrary(rows: StoryProgressRow[], visible: (storyId: string) => boolean): MyLibraryLists {
  const shown = rows.filter((r) => visible(r.story_id));
  const newest = (key: "last_opened_at" | "saved_at" | "finished_at") => (a: StoryProgressRow, b: StoryProgressRow) =>
    (b[key] ?? "").localeCompare(a[key] ?? "");
  return {
    continueReading: shown.filter(isInProgress).sort(newest("last_opened_at")),
    saved: shown.filter((r) => r.saved_at).sort(newest("saved_at")),
    finished: shown.filter((r) => r.finished_at).sort(newest("finished_at")),
  };
}
