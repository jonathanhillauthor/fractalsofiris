import { afterEach, describe, expect, it, vi } from "vitest";
import { chunk, sendEmails } from "./index";
import { notificationEmail } from "./templates";

const email = (to: string) => ({ to, subject: "Hi", html: "<p>Hi</p>", text: "Hi" });

describe("chunk", () => {
  it("splits into batches", () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunk([], 100)).toEqual([]);
  });
});

describe("sendEmails", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("skips (and doesn't fail) without an API key", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    vi.spyOn(console, "info").mockImplementation(() => {});
    const result = await sendEmails([email("a@example.com")]);
    expect(result.status).toBe("skipped");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sends in batches of 100, one recipient per email", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "Fractals of Iris <news@example.com>");
    const fetch = vi.fn(async (_url: string, init: RequestInit) => {
      const batch = JSON.parse(String(init.body)) as { to: string[]; from: string }[];
      return new Response(JSON.stringify({ data: batch.map((_, i) => ({ id: String(i) })) }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetch);
    const emails = Array.from({ length: 150 }, (_, i) => email(`fan${i}@example.com`));
    const result = await sendEmails(emails, "n1");
    expect(result).toEqual({ status: "sent", sent: 150, error: undefined });
    expect(fetch).toHaveBeenCalledTimes(2);
    const first = JSON.parse(String(fetch.mock.calls[0][1].body));
    expect(first).toHaveLength(100);
    expect(first[0]).toMatchObject({ from: "Fractals of Iris <news@example.com>", to: ["fan0@example.com"] });
    expect((fetch.mock.calls[1][1].headers as Record<string, string>)["Idempotency-Key"]).toBe("n1-1");
  });

  it("reports partial failures", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.spyOn(console, "error").mockImplementation(() => {});
    let call = 0;
    vi.stubGlobal("fetch", vi.fn(async () => (call++ === 0 ? new Response(JSON.stringify({ data: Array(100).fill({}) })) : new Response("quota", { status: 429 }))));
    const result = await sendEmails(Array.from({ length: 101 }, (_, i) => email(`f${i}@example.com`)));
    expect(result.status).toBe("partial");
    expect(result.sent).toBe(100);
    expect(result.error).toContain("429");
  });
});

describe("notificationEmail", () => {
  it("escapes text and includes the unsubscribe link", () => {
    const mail = notificationEmail({
      title: "New story: <Doors> & Keys",
      body: "A door.",
      url: "https://example.com/stories/doors",
      unsubscribeUrl: "https://example.com/unsubscribe?token=abc",
      siteUrl: "https://example.com",
    });
    expect(mail.html).toContain("New story: &lt;Doors&gt; &amp; Keys");
    expect(mail.html).not.toContain("<Doors>");
    expect(mail.html).toContain("https://example.com/unsubscribe?token=abc");
    expect(mail.text).toContain("Turn them off: https://example.com/unsubscribe?token=abc");
    expect(mail.text).toContain("Read more: https://example.com/stories/doors");
  });
});
