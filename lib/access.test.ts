import { describe, expect, it } from "vitest";
import { canReadStory, lockedMessage, viewerRank, type AccessLevel } from "./access";

const levels: AccessLevel[] = [
  { key: "everyone", name: "Everyone", rank: 0 },
  { key: "free", name: "Free account", rank: 10 },
];
const visitor = { signedIn: false, isAdmin: false };
const fan = { signedIn: true, isAdmin: false };
const admin = { signedIn: true, isAdmin: true };
const story = (access_level: string, status = "published") => ({ access_level, status });

describe("canReadStory", () => {
  it("lets everyone read 'Everyone' stories", () => {
    expect(canReadStory(story("everyone"), levels, visitor)).toBe(true);
    expect(canReadStory(story("everyone"), levels, fan)).toBe(true);
  });

  it("needs a signed-in account for 'Free account' stories", () => {
    expect(canReadStory(story("free"), levels, visitor)).toBe(false);
    expect(canReadStory(story("free"), levels, fan)).toBe(true);
  });

  it("keeps drafts from everyone but the admin", () => {
    expect(canReadStory(story("everyone", "draft"), levels, fan)).toBe(false);
    expect(canReadStory(story("free", "draft"), levels, admin)).toBe(true);
  });

  it("treats an unknown level as locked", () => {
    expect(canReadStory(story("mystery"), levels, fan)).toBe(false);
  });

  it("supports a future paid level without code changes", () => {
    const withPaid = [...levels, { key: "members", name: "Members", rank: 20 }];
    expect(canReadStory(story("members"), withPaid, fan)).toBe(false);
    expect(canReadStory(story("members"), withPaid, admin)).toBe(true);
    expect(lockedMessage(story("members"), withPaid, fan)).toBe("This story is for Members readers.");
  });
});

describe("viewerRank and lockedMessage", () => {
  it("gives visitors the 'everyone' rank and signed-in readers the 'free' rank", () => {
    expect(viewerRank(levels, visitor)).toBe(0);
    expect(viewerRank(levels, fan)).toBe(10);
  });

  it("asks visitors to sign in for free-account stories", () => {
    expect(lockedMessage(story("free"), levels, visitor)).toBe("Sign in with a free account to read this story.");
  });
});
