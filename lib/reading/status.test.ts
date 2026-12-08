import { describe, expect, it } from "vitest";
import { cardStatus, isInProgress, isNeverRead, positionColumns, statusLabel, type StoryProgressRow } from "./status";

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

const at = { blockIndex: 3, charOffset: 0, snippet: "x", progress: 0.4 };

describe("card status", () => {
  it("is empty without a row", () => {
    expect(cardStatus(null)).toEqual({ saved: false, bookmarked: false, finished: false, progress: null });
  });

  it("shows star, bookmark and progress", () => {
    const status = cardStatus(row({ saved_at: "2026-12-08", ...positionColumns("manual", at) }));
    expect(status).toEqual({ saved: true, bookmarked: true, finished: false, progress: 0.4 });
    expect(statusLabel(status)).toBe("Saved, Bookmarked");
  });

  it("an automatic position alone shows progress but no bookmark", () => {
    expect(cardStatus(row(positionColumns("auto", at)))).toMatchObject({ bookmarked: false, progress: 0.4 });
  });

  it("finished stories show a check and no progress", () => {
    const status = cardStatus(row({ finished_at: "2026-12-08", ...positionColumns("auto", at) }));
    expect(status).toMatchObject({ finished: true, progress: null });
    expect(statusLabel(status)).toBe("Finished");
  });
});

describe("in progress and never read", () => {
  it("in progress needs a position and no finish", () => {
    expect(isInProgress(row(positionColumns("auto", at)))).toBe(true);
    expect(isInProgress(row({ finished_at: "x", ...positionColumns("auto", at) }))).toBe(false);
    expect(isInProgress(row())).toBe(false);
  });

  it("never read = no row, or a row with no position and no finish", () => {
    expect(isNeverRead(null)).toBe(true);
    expect(isNeverRead(row({ saved_at: "x" }))).toBe(true);
    expect(isNeverRead(row(positionColumns("auto", at)))).toBe(false);
    expect(isNeverRead(row({ finished_at: "x" }))).toBe(false);
  });
});
