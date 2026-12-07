import { describe, expect, it } from "vitest";
import { countWords, pageCount, pageCountLabel, WORDS_PER_PAGE } from "./config";

describe("page count", () => {
  it("is words / 250 rounded up", () => {
    expect(WORDS_PER_PAGE).toBe(250);
    expect(pageCount(250)).toBe(1);
    expect(pageCount(251)).toBe(2);
    expect(pageCount(2999)).toBe(12);
    expect(pageCount(3000)).toBe(12);
  });

  it("is at least 1, even for an empty story", () => {
    expect(pageCount(0)).toBe(1);
    expect(pageCount(-5)).toBe(1);
  });

  it("reads naturally", () => {
    expect(pageCountLabel(100)).toBe("about 1 page");
    expect(pageCountLabel(2900)).toBe("about 12 pages");
  });
});

describe("word count", () => {
  it("ignores HTML tags and counts contractions and hyphenated words once", () => {
    expect(countWords("<h2>Chapter One</h2><p>It wasn’t a <strong>well-lit</strong> room.</p>")).toBe(7);
    expect(countWords("<p>It wasn&rsquo;t</p>")).toBe(2);
  });

  it("handles entities, scene breaks and empty text", () => {
    expect(countWords("<p>Rain&nbsp;fell.</p><hr><p>Then &mdash; silence.</p>")).toBe(4);
    expect(countWords("")).toBe(0);
  });
});
