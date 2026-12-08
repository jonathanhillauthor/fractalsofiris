// Checks positions and ids sent from the browser before they reach the
// database. Pure functions, tested in validate.test.ts.

import { SNIPPET_LENGTH } from "./config";
import type { ReadingPosition } from "./position";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** No real story has this many paragraphs; anything larger is junk. */
const MAX_BLOCK_INDEX = 100_000;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

/** A valid ReadingPosition, or null. Snippets are trimmed to SNIPPET_LENGTH characters. */
export function parsePosition(value: unknown): ReadingPosition | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const { blockIndex, charOffset = 0, snippet = "", progress } = v;
  if (!Number.isInteger(blockIndex) || (blockIndex as number) < 0 || (blockIndex as number) > MAX_BLOCK_INDEX) return null;
  if (!Number.isInteger(charOffset) || (charOffset as number) < 0 || (charOffset as number) > 1_000_000) return null;
  if (typeof snippet !== "string") return null;
  if (typeof progress !== "number" || !Number.isFinite(progress)) return null;
  return {
    blockIndex: blockIndex as number,
    charOffset: charOffset as number,
    snippet: Array.from(snippet).slice(0, SNIPPET_LENGTH).join(""),
    progress: Math.min(1, Math.max(0, progress)),
  };
}

/** What the browser sends to /api/reading-progress. */
export type ProgressBeacon =
  | { storyId: string; kind: "open" }
  | { storyId: string; kind: "auto"; position: ReadingPosition; promptPending: boolean };

export function parseBeacon(value: unknown): ProgressBeacon | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (!isUuid(v.storyId)) return null;
  if (v.kind === "open") return { storyId: v.storyId, kind: "open" };
  if (v.kind !== "auto") return null;
  const position = parsePosition(v.position);
  if (!position) return null;
  return { storyId: v.storyId, kind: "auto", position, promptPending: v.promptPending === true };
}
