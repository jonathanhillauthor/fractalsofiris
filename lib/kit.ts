import "server-only";

// A small wrapper around Kit's API v4 (https://developers.kit.com), used to
// keep Kit's subscriber list in step with the site (decision 0030). Kit sends
// the story announcement emails; the site only adds and removes people.
// If KIT_API_KEY isn't set, nothing happens and the site keeps working.
// Errors are logged, never thrown: a Kit hiccup must not break sign-in.

const KIT_API = "https://api.kit.com/v4";

export function kitConfig() {
  const apiKey = process.env.KIT_API_KEY?.trim();
  if (!apiKey) return null;
  // Optional: a tag (by its number in Kit) added to everyone the site sends,
  // so they're easy to find and target in Kit.
  const tagId = process.env.KIT_TAG_ID?.trim();
  return { apiKey, tagId: tagId && /^\d+$/.test(tagId) ? tagId : null };
}

async function kitFetch(apiKey: string, path: string, init: RequestInit = {}) {
  return fetch(`${KIT_API}${path}`, {
    ...init,
    headers: {
      "X-Kit-Api-Key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": "fractals-of-iris-website",
      ...init.headers,
    },
  });
}

async function describe(response: Response) {
  const detail = await response.text().catch(() => "");
  return `${response.status} ${detail.slice(0, 300)}`;
}

/**
 * Adds someone to Kit (or updates their first name if they're already there).
 * Kit won't re-subscribe someone who unsubscribed through Kit: that is kept as
 * their choice. Returns true if Kit accepted it.
 */
export async function addToKit(email: string, firstName?: string | null): Promise<boolean> {
  const config = kitConfig();
  if (!config || !email) return false;
  try {
    const created = await kitFetch(config.apiKey, "/subscribers", {
      method: "POST",
      body: JSON.stringify({ email_address: email, first_name: firstName || null }),
    });
    if (!created.ok) {
      console.error("Kit: adding a subscriber failed:", await describe(created));
      return false;
    }
    console.info(`Kit: subscriber added or updated (${created.status}).`);
    if (config.tagId) {
      const tagged = await kitFetch(config.apiKey, `/tags/${config.tagId}/subscribers`, {
        method: "POST",
        body: JSON.stringify({ email_address: email }),
      });
      if (!tagged.ok) console.error("Kit: tagging a subscriber failed:", await describe(tagged));
    }
    return true;
  } catch (e) {
    console.error("Kit: adding a subscriber failed:", e instanceof Error ? e.message : String(e));
    return false;
  }
}

/**
 * Unsubscribes someone in Kit (they stop getting announcement emails). Kit
 * treats this like the person clicking "unsubscribe" in an email. Returns true
 * if they're no longer subscribed (including if Kit never had them).
 */
export async function removeFromKit(email: string): Promise<boolean> {
  const config = kitConfig();
  if (!config || !email) return false;
  try {
    const found = await kitFetch(config.apiKey, `/subscribers?email_address=${encodeURIComponent(email)}`);
    if (!found.ok) {
      console.error("Kit: looking up a subscriber failed:", await describe(found));
      return false;
    }
    const json = (await found.json().catch(() => null)) as { subscribers?: { id: number }[] } | null;
    const id = json?.subscribers?.[0]?.id;
    if (id == null) return true; // Not an active subscriber in Kit: nothing to do.
    const removed = await kitFetch(config.apiKey, `/subscribers/${id}/unsubscribe`, { method: "POST", body: "{}" });
    if (!removed.ok) {
      console.error("Kit: unsubscribing failed:", await describe(removed));
      return false;
    }
    return true;
  } catch (e) {
    console.error("Kit: unsubscribing failed:", e instanceof Error ? e.message : String(e));
    return false;
  }
}

/**
 * Settings for story emails that the site creates in Kit (decision 0031).
 * Uses its own key, KIT_BROADCAST_API_KEY, because sending needs a Kit key
 * with "Full access"; the subscriber key above can't send on purpose.
 * KIT_BROADCAST_MODE: "schedule" (default) sends KIT_BROADCAST_DELAY_MINUTES
 * (default 10) after publishing; "draft" leaves a draft in Kit to send by hand.
 */
export function kitBroadcastConfig() {
  const apiKey = process.env.KIT_BROADCAST_API_KEY?.trim();
  if (!apiKey) return null;
  const mode = process.env.KIT_BROADCAST_MODE?.trim().toLowerCase() === "draft" ? "draft" : "schedule";
  const delay = Number.parseInt(process.env.KIT_BROADCAST_DELAY_MINUTES ?? "", 10);
  const delayMinutes = Number.isFinite(delay) && delay >= 1 && delay <= 1440 ? delay : 10;
  return { apiKey, mode, delayMinutes } as const;
}

export type KitBroadcastResult =
  | { status: "scheduled"; sendAt: Date }
  | { status: "draft" }
  | { status: "skipped" }
  | { status: "failed"; error: string };

/**
 * Creates an email to all Kit subscribers: scheduled, or as a draft. Kit adds
 * the unsubscribe link and postal address from the account's email template.
 */
export async function createKitBroadcast(
  input: { subject: string; previewText: string; content: string; description: string },
  now: Date = new Date(),
): Promise<KitBroadcastResult> {
  const config = kitBroadcastConfig();
  if (!config) return { status: "skipped" };
  const sendAt = config.mode === "schedule" ? new Date(now.getTime() + config.delayMinutes * 60_000) : null;
  try {
    const response = await kitFetch(config.apiKey, "/broadcasts", {
      method: "POST",
      body: JSON.stringify({
        subject: input.subject.slice(0, 250),
        preview_text: input.previewText.slice(0, 250),
        description: input.description.slice(0, 250),
        content: input.content,
        public: false,
        published_at: now.toISOString(),
        send_at: sendAt ? sendAt.toISOString() : null,
      }),
    });
    if (!response.ok) {
      const error = await describe(response);
      console.error("Kit: creating the story email failed:", error);
      return { status: "failed", error };
    }
    console.info(`Kit: story email ${sendAt ? "scheduled" : "saved as a draft"}.`);
    return sendAt ? { status: "scheduled", sendAt } : { status: "draft" };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    console.error("Kit: creating the story email failed:", error);
    return { status: "failed", error };
  }
}
