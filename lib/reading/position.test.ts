import { describe, expect, it } from "vitest";
import { numberBlocks } from "./blocks";
import { GOOD_DISTANCE_BLOCKS, GOOD_DISTANCE_WORDS } from "./config";
import {
  blockAtProgress,
  isGoodDistancePast,
  makeSnippet,
  positionAt,
  progressAt,
  progressLabel,
  resolvePosition,
  type BlockInfo,
} from "./position";

const story = (...texts: string[]): BlockInfo[] =>
  texts.map((t) => ({ snippet: makeSnippet(t), words: t ? t.split(/\s+/).length : 0 }));

const original = story(
  "The ship came down over the glass sea at dawn.",
  "Iris watched it from the lighthouse.",
  "",
  "Nobody had landed here in a hundred years.",
  "She went down to meet it.",
);

describe("resolvePosition", () => {
  it("finds the same block when nothing changed (exact match)", () => {
    const pos = positionAt(3, original);
    expect(resolvePosition(pos, original)).toEqual({ blockIndex: 3, method: "exact" });
  });

  it("finds a block that moved after an edit, by its text", () => {
    const pos = positionAt(3, original);
    const edited = story("A new opening paragraph.", "And another one.", ...original.map((b) => b.snippet));
    expect(resolvePosition(pos, edited)).toEqual({ blockIndex: 5, method: "snippet" });
  });

  it("still matches a block whose ending was edited", () => {
    const pos = positionAt(1, original);
    const edited = story(original[0].snippet, "Iris watched it from the lighthouse, shaking.", "", "x", "y");
    expect(resolvePosition(pos, edited)?.blockIndex).toBe(1);
  });

  it("prefers the nearest copy when the same text appears twice", () => {
    const repeated = story("Again.", "One", "Again.", "Two", "Three", "Again.");
    const pos = { blockIndex: 4, charOffset: 0, snippet: "Again.", progress: 0.6 };
    expect(resolvePosition(pos, repeated)).toEqual({ blockIndex: 5, method: "snippet" });
  });

  it("falls back to how far down the story when the block was deleted", () => {
    const pos = { ...positionAt(3, original), snippet: "A paragraph that no longer exists anywhere" };
    const resolved = resolvePosition(pos, original);
    expect(resolved?.method).toBe("progress");
    expect(resolved?.blockIndex).toBe(blockAtProgress(pos.progress, original));
  });

  it("returns null for an empty story (open at the top)", () => {
    expect(resolvePosition(positionAt(2, original), [])).toBeNull();
  });

  it("copes with a block number past the end of a shortened story", () => {
    const pos = { blockIndex: 40, charOffset: 0, snippet: "", progress: 0.9 };
    expect(resolvePosition(pos, original)?.blockIndex).toBeLessThan(original.length);
  });
});

describe("progress", () => {
  it("counts words before the block", () => {
    const blocks = story("one two", "three four five six", "seven eight");
    expect(progressAt(0, blocks)).toBe(0);
    expect(progressAt(1, blocks)).toBeCloseTo(2 / 8);
    expect(progressAt(2, blocks)).toBeCloseTo(6 / 8);
    expect(blockAtProgress(0.5, blocks)).toBe(1);
  });

  it("labels progress in steps of 5%, never 0 or 100", () => {
    expect(progressLabel(0.41)).toBe("About 40% read");
    expect(progressLabel(0)).toBe("About 1% read");
    expect(progressLabel(1)).toBe("About 99% read");
  });
});

describe("isGoodDistancePast", () => {
  const long = Array.from({ length: 30 }, () => ({ snippet: "x", words: 100 }));
  const short = Array.from({ length: 30 }, () => ({ snippet: "x", words: 10 }));

  it("needs both enough blocks and enough words", () => {
    const blocksNeeded = GOOD_DISTANCE_BLOCKS;
    expect(isGoodDistancePast(2, 2 + blocksNeeded, long)).toBe(blocksNeeded * 100 >= GOOD_DISTANCE_WORDS);
    expect(isGoodDistancePast(2, 2 + blocksNeeded - 1, long)).toBe(false);
    // Plenty of blocks but too few words.
    expect(isGoodDistancePast(0, 20, short)).toBe(20 * 10 >= GOOD_DISTANCE_WORDS);
    expect(isGoodDistancePast(0, 29, short)).toBe(29 * 10 >= GOOD_DISTANCE_WORDS);
  });

  it("never counts moving backwards", () => {
    expect(isGoodDistancePast(20, 3, long)).toBe(false);
  });
});

describe("numberBlocks", () => {
  it("numbers top-level blocks and lists their snippets and words", () => {
    const { html, blocks } = numberBlocks(
      "<h2>Part one</h2><p>It began <em>here</em> &amp; there.</p><hr><blockquote><p>Inner</p><p>Two</p></blockquote>",
    );
    expect(html).toBe(
      '<h2 data-block="0">Part one</h2><p data-block="1">It began <em>here</em> &amp; there.</p><hr data-block="2"><blockquote data-block="3"><p>Inner</p><p>Two</p></blockquote>',
    );
    expect(blocks).toEqual([
      { snippet: "Part one", words: 2 },
      { snippet: "It began here & there.", words: 4 },
      { snippet: "", words: 0 },
      { snippet: "Inner Two", words: 2 },
    ]);
  });

  it("keeps snippets to 60 characters and decodes entities", () => {
    const { blocks } = numberBlocks(`<p>${"a".repeat(80)}</p><p>don&rsquo;t&nbsp;stop</p>`);
    expect(blocks[0].snippet).toHaveLength(60);
    expect(blocks[1].snippet).toBe("don’t stop");
  });

  it("handles empty text", () => {
    expect(numberBlocks("")).toEqual({ html: "", blocks: [] });
  });
});
