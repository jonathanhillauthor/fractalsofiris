// Reading positions: where in a story someone is, stored so it survives small
// edits to the story text. Pure functions, used by the server (to work out
// where to jump) and tested in position.test.ts. See decision 0021.

import { GOOD_DISTANCE_BLOCKS, GOOD_DISTANCE_WORDS, SNIPPET_LENGTH } from "./config";

/** A position as stored in the database (story_progress.manual_* / auto_*). */
export type ReadingPosition = {
  /** Index of the top-level block (paragraph, heading, scene break). */
  blockIndex: number;
  /** Characters into that block (0 for now). */
  charOffset: number;
  /** The first ~60 characters of the block's text, to find it again after an edit. */
  snippet: string;
  /** How far down the story, 0 to 1. */
  progress: number;
};

/** What the reader knows about each block of the current text. */
export type BlockInfo = { snippet: string; words: number };

/** Whitespace squashed to single spaces, trimmed. */
export function normalizeText(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

/** The snippet stored for a block: its first SNIPPET_LENGTH characters. */
export function makeSnippet(text: string) {
  return Array.from(normalizeText(text)).slice(0, SNIPPET_LENGTH).join("");
}

/** Words in a piece of plain text. */
export function wordCount(text: string) {
  return text.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

/** How far down the story the start of a block is (0 to 1), by words. */
export function progressAt(blockIndex: number, blocks: BlockInfo[]) {
  const total = blocks.reduce((sum, b) => sum + b.words, 0);
  if (total === 0 || blocks.length === 0) return 0;
  const before = blocks.slice(0, blockIndex).reduce((sum, b) => sum + b.words, 0);
  return Math.min(1, Math.max(0, before / total));
}

/** The position to store for a block. */
export function positionAt(blockIndex: number, blocks: BlockInfo[]): ReadingPosition {
  return {
    blockIndex,
    charOffset: 0,
    snippet: blocks[blockIndex]?.snippet ?? "",
    progress: progressAt(blockIndex, blocks),
  };
}

// How alike two snippets are, 0 to 1: the share of the stored snippet that
// matches the start of the block, or that appears inside it.
function similarity(stored: string, block: string) {
  if (!stored) return 0;
  if (block.startsWith(stored)) return 1;
  if (block.includes(stored)) return 0.9;
  let same = 0;
  while (same < stored.length && same < block.length && stored[same] === block[same]) same++;
  return same / stored.length;
}

/** A match must share at least this much of the snippet to count. */
const MIN_SIMILARITY = 0.6;

export type ResolvedPosition = {
  blockIndex: number;
  /** How it was found: same place, by its text, or by how far down it was. */
  method: "exact" | "snippet" | "progress";
};

/**
 * Finds a stored position in the current text:
 *   1. the same block number, if that block still starts with the snippet;
 *   2. otherwise the block whose text best matches the snippet (nearest to
 *      the old place when there's a tie);
 *   3. otherwise the block at the same distance down the story.
 * Returns null for an empty story (open at the top).
 */
export function resolvePosition(position: ReadingPosition, blocks: BlockInfo[]): ResolvedPosition | null {
  if (blocks.length === 0) return null;
  const snippet = normalizeText(position.snippet);
  const at = blocks[position.blockIndex];
  if (at && normalizeText(at.snippet).startsWith(snippet)) {
    return { blockIndex: position.blockIndex, method: "exact" };
  }

  if (snippet) {
    let best = -1;
    let bestScore = 0;
    blocks.forEach((block, index) => {
      const score = similarity(snippet, normalizeText(block.snippet));
      const closer = best >= 0 && Math.abs(index - position.blockIndex) < Math.abs(best - position.blockIndex);
      if (score > bestScore || (score === bestScore && score > 0 && closer)) {
        best = index;
        bestScore = score;
      }
    });
    if (best >= 0 && bestScore >= MIN_SIMILARITY) return { blockIndex: best, method: "snippet" };
  }

  return { blockIndex: blockAtProgress(position.progress, blocks), method: "progress" };
}

/** The block that starts at (or just before) a distance down the story. */
export function blockAtProgress(progress: number, blocks: BlockInfo[]) {
  const p = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  let index = 0;
  for (let i = 0; i < blocks.length; i++) {
    if (progressAt(i, blocks) <= p) index = i;
    else break;
  }
  return index;
}

/**
 * True when `current` is "a good distance" past `bookmark`: at least
 * GOOD_DISTANCE_BLOCKS blocks and at least GOOD_DISTANCE_WORDS words further
 * on. Moving backwards never counts.
 */
export function isGoodDistancePast(bookmark: number, current: number, blocks: BlockInfo[]) {
  if (current - bookmark < GOOD_DISTANCE_BLOCKS) return false;
  const words = blocks.slice(bookmark, current).reduce((sum, b) => sum + b.words, 0);
  return words >= GOOD_DISTANCE_WORDS;
}

/** "About 40% read" (never 0% or 100%: they've started and not finished). */
export function progressLabel(progress: number) {
  const percent = Math.min(99, Math.max(1, Math.round((progress * 100) / 5) * 5));
  return `About ${percent}% read`;
}
