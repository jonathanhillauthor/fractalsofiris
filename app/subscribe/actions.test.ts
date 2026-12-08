import { beforeEach, describe, expect, it, vi } from "vitest";

const insert = vi.fn(async (row: unknown) => ({ error: null, row }));
let currentUser: { id: string; email?: string } | null = null;

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ from: () => ({ insert }) }),
}));
vi.mock("@/lib/profile", () => ({ getCurrentUser: async () => currentUser }));

const { sendFeedback } = await import("./actions");

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [k, v] of Object.entries(fields)) data.set(k, v);
  return data;
}

describe("sendFeedback", () => {
  beforeEach(() => {
    insert.mockClear();
    currentUser = null;
  });

  it("quietly ignores bots that fill in the hidden field", async () => {
    expect(await sendFeedback({}, form({ message: "Buy now", website: "spam.example" }))).toEqual({ ok: true });
    expect(insert).not.toHaveBeenCalled();
  });

  it("needs a message", async () => {
    expect((await sendFeedback({}, form({ message: "   " }))).error).toBeTruthy();
    expect(insert).not.toHaveBeenCalled();
  });

  it("checks a visitor's optional email", async () => {
    expect((await sendFeedback({}, form({ message: "Maps", email: "not-an-email" }))).error).toBeTruthy();
    expect(await sendFeedback({}, form({ message: "Maps", email: "" }))).toEqual({ ok: true });
    expect(insert).toHaveBeenCalledWith({ user_id: null, email: null, topic: "paid", message: "Maps" });
  });

  it("attaches signed-in fans and ignores a typed email", async () => {
    currentUser = { id: "u1", email: "fan@example.com" };
    await sendFeedback({}, form({ message: "Audiobooks", email: "someone@else.com" }));
    expect(insert).toHaveBeenCalledWith({ user_id: "u1", email: "fan@example.com", topic: "paid", message: "Audiobooks" });
  });
});
