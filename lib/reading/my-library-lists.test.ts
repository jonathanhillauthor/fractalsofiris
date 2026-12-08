import { describe, expect, it } from "vitest";
import { sortMyLibrary } from "./my-library-lists";
import { positionColumns, type StoryProgressRow } from "./status";

const at = { blockIndex: 3, charOffset: 0, snippet: "x", progress: 0.4 };
const row = (story: string, over: Partial<StoryProgressRow> = {}): StoryProgressRow => ({
  user_id: "u",
  story_id: story,
  ...positionColumns("manual", null),
  ...positionColumns("auto", null),
  saved_at: null,
  finished_at: null,
  last_opened_at: "2026-12-01T00:00:00Z",
  prompt_pending: false,
  ...over,
});

describe("sortMyLibrary", () => {
  const rows = [
    row("a", { ...positionColumns("auto", at), last_opened_at: "2026-12-02T00:00:00Z" }),
    row("b", { ...positionColumns("manual", at), last_opened_at: "2026-12-05T00:00:00Z", saved_at: "2026-12-01T00:00:00Z" }),
    row("c", { saved_at: "2026-12-04T00:00:00Z" }),
    row("d", { finished_at: "2026-12-03T00:00:00Z", ...positionColumns("auto", at) }),
    row("locked", { ...positionColumns("auto", at), saved_at: "2026-12-09T00:00:00Z" }),
    row("opened-only"),
  ];
  const lists = sortMyLibrary(rows, (id) => id !== "locked");

  it("lists stories in progress, newest opened first, never finished ones", () => {
    expect(lists.continueReading.map((r) => r.story_id)).toEqual(["b", "a"]);
  });

  it("lists saved stories newest first; a story can be in both lists", () => {
    expect(lists.saved.map((r) => r.story_id)).toEqual(["c", "b"]);
  });

  it("lists finished stories", () => {
    expect(lists.finished.map((r) => r.story_id)).toEqual(["d"]);
  });

  it("hides stories that are locked or unpublished", () => {
    const all = [...lists.continueReading, ...lists.saved, ...lists.finished].map((r) => r.story_id);
    expect(all).not.toContain("locked");
    expect(all).not.toContain("opened-only");
  });
});
