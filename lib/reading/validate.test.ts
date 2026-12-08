import { describe, expect, it } from "vitest";
import { parseBeacon, parsePosition } from "./validate";

const id = "4f6c1d2e-8a9b-4c3d-9e1f-0a1b2c3d4e5f";

describe("parsePosition", () => {
  it("accepts a good position and clamps progress", () => {
    expect(parsePosition({ blockIndex: 3, snippet: "Hello", progress: 1.4 })).toEqual({
      blockIndex: 3,
      charOffset: 0,
      snippet: "Hello",
      progress: 1,
    });
  });

  it("rejects junk", () => {
    expect(parsePosition(null)).toBeNull();
    expect(parsePosition({ blockIndex: -1, progress: 0 })).toBeNull();
    expect(parsePosition({ blockIndex: 1.5, progress: 0 })).toBeNull();
    expect(parsePosition({ blockIndex: 1, progress: "half" })).toBeNull();
    expect(parsePosition({ blockIndex: 1, progress: Number.NaN })).toBeNull();
    expect(parsePosition({ blockIndex: 1, progress: 0, snippet: 7 })).toBeNull();
  });

  it("trims long snippets", () => {
    expect(parsePosition({ blockIndex: 0, progress: 0, snippet: "x".repeat(500) })?.snippet).toHaveLength(60);
  });
});

describe("parseBeacon", () => {
  it("accepts open and auto beacons", () => {
    expect(parseBeacon({ storyId: id, kind: "open" })).toEqual({ storyId: id, kind: "open" });
    expect(parseBeacon({ storyId: id, kind: "auto", position: { blockIndex: 2, progress: 0.2 }, promptPending: true })).toMatchObject({
      kind: "auto",
      promptPending: true,
      position: { blockIndex: 2 },
    });
  });

  it("rejects bad ids, kinds and positions", () => {
    expect(parseBeacon({ storyId: "nope", kind: "open" })).toBeNull();
    expect(parseBeacon({ storyId: id, kind: "delete" })).toBeNull();
    expect(parseBeacon({ storyId: id, kind: "auto" })).toBeNull();
  });
});
