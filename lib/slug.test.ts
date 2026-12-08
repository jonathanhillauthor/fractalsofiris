import { describe, expect, it } from "vitest";
import { slugify, SLUG_PATTERN } from "./slug";

describe("slugify", () => {
  it("makes web-address-friendly names", () => {
    expect(slugify("The First Door!")).toBe("the-first-door");
    expect(slugify("  Ünïcödé & Friends' Tale ")).toBe("unicode-friends-tale");
    expect(slugify("???")).toBe("untitled");
  });

  it("always matches the pattern the database checks", () => {
    for (const s of ["A--B", "-x-", "World 12", "Chapter 1: The End"]) expect(slugify(s)).toMatch(SLUG_PATTERN);
  });
});
