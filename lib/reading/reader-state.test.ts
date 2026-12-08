import { describe, expect, it } from "vitest";
import { positionAt, type BlockInfo } from "./position";
import { readerState } from "./reader-state";
import { positionColumns, type StoryProgressRow } from "./status";

const blocks: BlockInfo[] = Array.from({ length: 40 }, (_, i) => ({ snippet: `Paragraph ${i} begins here`, words: 80 }));

const row = (over: Partial<StoryProgressRow> = {}): StoryProgressRow => ({
  user_id: "u",
  story_id: "s",
  ...positionColumns("manual", null),
  ...positionColumns("auto", null),
  saved_at: null,
  finished_at: null,
  last_opened_at: "2026-12-08T00:00:00Z",
  prompt_pending: false,
  ...over,
});

describe("readerState", () => {
  it("opens at the top with no progress", () => {
    expect(readerState("s", null, blocks)).toMatchObject({ target: null, manualIndex: null, askOnOpen: false });
  });

  it("jumps to the manual bookmark before the automatic position", () => {
    const state = readerState("s", row({ ...positionColumns("manual", positionAt(10, blocks)), ...positionColumns("auto", positionAt(12, blocks)) }), blocks);
    expect(state.target).toEqual({ index: 10, kind: "manual" });
    expect(state.autoIndex).toBe(12);
  });

  it("uses the automatic position when there's no bookmark", () => {
    expect(readerState("s", row(positionColumns("auto", positionAt(7, blocks))), blocks).target).toEqual({ index: 7, kind: "auto" });
  });

  it("opens finished stories and ?from=start at the top", () => {
    const withAuto = row(positionColumns("auto", positionAt(7, blocks)));
    expect(readerState("s", { ...withAuto, finished_at: "x" }, blocks).target).toBeNull();
    expect(readerState("s", withAuto, blocks, { fromStart: true }).target).toBeNull();
  });

  it("asks on open only when pending and a good distance past the bookmark", () => {
    const far = row({
      ...positionColumns("manual", positionAt(5, blocks)),
      ...positionColumns("auto", positionAt(20, blocks)),
      prompt_pending: true,
    });
    expect(readerState("s", far, blocks).askOnOpen).toBe(true);
    expect(readerState("s", { ...far, prompt_pending: false }, blocks).askOnOpen).toBe(false);
    expect(readerState("s", far, blocks, { fromStart: true }).askOnOpen).toBe(false);
    const near = { ...far, ...positionColumns("auto", positionAt(6, blocks)) };
    expect(readerState("s", near, blocks).askOnOpen).toBe(false);
  });
});
