// What the reader page needs to know about the signed-in reader's progress in
// one story, worked out on the server from their story_progress row and the
// current text. Pure, tested in reader-state.test.ts.

import { isGoodDistancePast, resolvePosition, type BlockInfo } from "./position";
import { autoPosition, manualPosition, type StoryProgressRow } from "./status";

export type ReaderState = {
  storyId: string;
  /** Block holding the manual bookmark in the current text, or null. */
  manualIndex: number | null;
  /** Block of the automatic position in the current text, or null. */
  autoIndex: number | null;
  saved: boolean;
  finished: boolean;
  /** Where to jump on opening, or null to stay at the top. */
  target: { index: number; kind: "manual" | "auto" } | null;
  /** Ask "Last time you read further than your bookmark. Move it?" before jumping. */
  askOnOpen: boolean;
  /**
   * A fresh id for each time the server renders the page. The reader is keyed
   * on it, so opening the story again (from a card or a link) starts a new
   * reading visit and jumps to the bookmark again, even though Next.js keeps
   * pages you've left alive in the background (cacheComponents).
   */
  visitId?: string;
};

export function readerState(
  storyId: string,
  row: StoryProgressRow | null,
  blocks: BlockInfo[],
  { fromStart = false }: { fromStart?: boolean } = {},
): ReaderState {
  const manual = manualPosition(row);
  const auto = autoPosition(row);
  const manualIndex = manual ? (resolvePosition(manual, blocks)?.blockIndex ?? null) : null;
  const autoIndex = auto ? (resolvePosition(auto, blocks)?.blockIndex ?? null) : null;
  const finished = !!row?.finished_at;

  // Manual beats automatic. Finished stories (and ?from=start) open at the top.
  let target: ReaderState["target"] = null;
  if (!finished && !fromStart) {
    if (manualIndex !== null) target = { index: manualIndex, kind: "manual" };
    else if (autoIndex !== null) target = { index: autoIndex, kind: "auto" };
  }
  // Jumping to the very first block is the same as opening at the top.
  if (target && target.index === 0) target = null;

  const askOnOpen =
    !!row?.prompt_pending &&
    !finished &&
    !fromStart &&
    manualIndex !== null &&
    autoIndex !== null &&
    isGoodDistancePast(manualIndex, autoIndex, blocks);

  return { storyId, manualIndex, autoIndex, saved: !!row?.saved_at, finished, target, askOnOpen };
}
