import { afterEach, describe, expect, it, vi } from "vitest";
import { addToKit, createKitBroadcast, kitConfig, removeFromKit } from "./kit";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("kitConfig", () => {
  it("is off without an API key, and ignores a tag that isn't a number", () => {
    vi.stubEnv("KIT_API_KEY", "");
    expect(kitConfig()).toBeNull();
    vi.stubEnv("KIT_API_KEY", "kit_key");
    vi.stubEnv("KIT_TAG_ID", "site accounts");
    expect(kitConfig()).toEqual({ apiKey: "kit_key", tagId: null });
  });
});

describe("addToKit", () => {
  it("does nothing without an API key", async () => {
    vi.stubEnv("KIT_API_KEY", "");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(await addToKit("fan@example.com")).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("creates the subscriber, then tags them", async () => {
    vi.stubEnv("KIT_API_KEY", "kit_key");
    vi.stubEnv("KIT_TAG_ID", "42");
    const fetch = vi.fn(async () => json({ subscriber: { id: 1 } }, 201));
    vi.stubGlobal("fetch", fetch);
    expect(await addToKit("fan@example.com", "Ana")).toBe(true);

    const [createUrl, create] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(createUrl).toBe("https://api.kit.com/v4/subscribers");
    expect((create.headers as Record<string, string>)["X-Kit-Api-Key"]).toBe("kit_key");
    expect(JSON.parse(String(create.body))).toEqual({ email_address: "fan@example.com", first_name: "Ana" });

    const [tagUrl, tag] = fetch.mock.calls[1] as unknown as [string, RequestInit];
    expect(tagUrl).toBe("https://api.kit.com/v4/tags/42/subscribers");
    expect(JSON.parse(String(tag.body))).toEqual({ email_address: "fan@example.com" });
  });

  it("logs and returns false when Kit refuses, without throwing", async () => {
    vi.stubEnv("KIT_API_KEY", "kit_key");
    vi.stubGlobal("fetch", vi.fn(async () => json({ errors: ["The access token is invalid"] }, 401)));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await addToKit("fan@example.com")).toBe(false);
    expect(log).toHaveBeenCalled();
  });
});

describe("removeFromKit", () => {
  it("looks the person up by email, then unsubscribes them", async () => {
    vi.stubEnv("KIT_API_KEY", "kit_key");
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(json({ subscribers: [{ id: 348 }] }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetch);
    expect(await removeFromKit("fan+1@example.com")).toBe(true);
    expect(fetch.mock.calls[0][0]).toBe("https://api.kit.com/v4/subscribers?email_address=fan%2B1%40example.com");
    expect(fetch.mock.calls[1][0]).toBe("https://api.kit.com/v4/subscribers/348/unsubscribe");
    expect(fetch.mock.calls[1][1].method).toBe("POST");
  });

  it("is happy when Kit doesn't have them", async () => {
    vi.stubEnv("KIT_API_KEY", "kit_key");
    const fetch = vi.fn(async () => json({ subscribers: [] }));
    vi.stubGlobal("fetch", fetch);
    expect(await removeFromKit("fan@example.com")).toBe(true);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

describe("createKitBroadcast", () => {
  const input = { subject: "New story: The Door", previewText: "A short summary", content: "<p>Hi</p>", description: "story: The Door" };
  const now = new Date("2027-01-05T17:00:00Z");

  it("does nothing without a broadcast key (the subscriber key can't send)", async () => {
    vi.stubEnv("KIT_API_KEY", "kit_key");
    vi.stubEnv("KIT_BROADCAST_API_KEY", "");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(await createKitBroadcast(input, now)).toEqual({ status: "skipped" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("schedules it 10 minutes ahead by default, to everyone, not public", async () => {
    vi.stubEnv("KIT_BROADCAST_API_KEY", "kit_full");
    const fetch = vi.fn(async () => json({ broadcast: { id: 9 } }, 201));
    vi.stubGlobal("fetch", fetch);
    vi.spyOn(console, "info").mockImplementation(() => {});
    const result = await createKitBroadcast(input, now);
    expect(result).toEqual({ status: "scheduled", sendAt: new Date("2027-01-05T17:10:00Z") });
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.kit.com/v4/broadcasts");
    expect((init.headers as Record<string, string>)["X-Kit-Api-Key"]).toBe("kit_full");
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({ subject: input.subject, public: false, send_at: "2027-01-05T17:10:00.000Z" });
    expect(body).not.toHaveProperty("subscriber_filter");
  });

  it("saves a draft in draft mode", async () => {
    vi.stubEnv("KIT_BROADCAST_API_KEY", "kit_full");
    vi.stubEnv("KIT_BROADCAST_MODE", "draft");
    const fetch = vi.fn(async () => json({ broadcast: { id: 9 } }, 201));
    vi.stubGlobal("fetch", fetch);
    vi.spyOn(console, "info").mockImplementation(() => {});
    expect(await createKitBroadcast(input, now)).toEqual({ status: "draft" });
    expect(JSON.parse(String((fetch.mock.calls[0] as unknown as [string, RequestInit])[1].body)).send_at).toBeNull();
  });

  it("reports a refusal without throwing", async () => {
    vi.stubEnv("KIT_BROADCAST_API_KEY", "kit_full");
    vi.stubGlobal("fetch", vi.fn(async () => json({ errors: ["Forbidden"] }, 403)));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await createKitBroadcast(input, now);
    expect(result.status).toBe("failed");
  });
});
