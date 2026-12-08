import { describe, expect, it } from "vitest";
import { buildPollViews, cleanPollOptions, percentages, sortPolls } from "./polls";

describe("percentages", () => {
  it("adds up to 100", () => {
    expect(percentages([1, 1, 1])).toEqual([34, 33, 33]);
    expect(percentages([2, 1])).toEqual([67, 33]);
    expect(percentages([1, 0, 0])).toEqual([100, 0, 0]);
    const p = percentages([7, 3, 5, 11, 2, 1]);
    expect(p.reduce((a, b) => a + b, 0)).toBe(100);
  });
  it("is all zeros when nobody has voted", () => {
    expect(percentages([0, 0])).toEqual([0, 0]);
  });
});

describe("buildPollViews", () => {
  const poll = { id: "p1", question: "Which world next?", status: "open" as const, opened_at: "2026-12-01T00:00:00Z", closed_at: null, created_at: "2026-12-01T00:00:00Z", updated_at: "" };
  const options = [
    { id: "b", poll_id: "p1", label: "World 2", position: 1 },
    { id: "a", poll_id: "p1", label: "World 1", position: 0 },
    { id: "x", poll_id: "other", label: "Elsewhere", position: 0 },
  ];
  it("orders options, counts votes and finds the viewer's vote", () => {
    const [view] = buildPollViews([poll], options, [{ poll_id: "p1", option_id: "b", votes: 3 }], [{ poll_id: "p1", option_id: "b" }]);
    expect(view.options.map((o) => [o.label, o.votes, o.percent])).toEqual([["World 1", 0, 0], ["World 2", 3, 100]]);
    expect(view.totalVotes).toBe(3);
    expect(view.myVote).toBe("b");
  });
});

describe("sortPolls", () => {
  it("puts open polls first, newest first", () => {
    const p = (id: string, status: "open" | "closed" | "draft", openedAt: string | null) => ({ id, status, openedAt, createdAt: "2026-01-01" });
    const sorted = sortPolls([p("c", "closed", "2026-12-05"), p("o1", "open", "2026-11-01"), p("d", "draft", null), p("o2", "open", "2026-12-01")]);
    expect(sorted.map((x) => x.id)).toEqual(["o2", "o1", "c", "d"]);
  });
});

describe("cleanPollOptions", () => {
  it("drops blanks and repeats", () => {
    expect(cleanPollOptions([" Yes ", "", "no", "YES", "  "])).toEqual(["Yes", "no"]);
  });
});
