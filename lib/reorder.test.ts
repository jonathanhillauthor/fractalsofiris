import { describe, expect, it } from "vitest";
import { moveInList } from "./reorder";

describe("moveInList", () => {
  it("swaps with the neighbour", () => {
    expect(moveInList(["a", "b", "c"], "b", "up")).toEqual(["b", "a", "c"]);
    expect(moveInList(["a", "b", "c"], "b", "down")).toEqual(["a", "c", "b"]);
  });
  it("refuses to move past the ends", () => {
    expect(moveInList(["a", "b"], "a", "up")).toBeNull();
    expect(moveInList(["a", "b"], "b", "down")).toBeNull();
    expect(moveInList(["a"], "x", "up")).toBeNull();
  });
});
