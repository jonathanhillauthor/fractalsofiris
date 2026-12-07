import "server-only";

// A small wrapper around Resend's HTTP API (https://resend.com/docs), used for
// notification emails. No extra package: one fetch call per batch.
// If RESEND_API_KEY isn't set, nothing is sent and the caller is told so; the
// site keeps working (decision 0018).

export type OutgoingEmail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Extra mail headers, e.g. List-Unsubscribe. */
  headers?: Record<string, string>;
};

export type SendResult = { status: "sent" | "partial" | "failed" | "skipped"; sent: number; error?: string };

const RESEND_BATCH_URL = "https://api.resend.com/emails/batch";
/** Resend accepts up to 100 emails per batch request. */
export const BATCH_SIZE = 100;

export function emailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim() || "Fractals of Iris <onboarding@resend.dev>";
  return apiKey ? { apiKey, from } : null;
}

export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/**
 * Sends emails in batches of 100. Each email goes to one person, so nobody
 * sees anyone else's address. `idempotencyKey` stops Resend sending the same
 * batch twice if a request is retried.
 */
export async function sendEmails(emails: OutgoingEmail[], idempotencyKey?: string): Promise<SendResult> {
  const config = emailConfig();
  if (!config) {
    console.info(`Email skipped (RESEND_API_KEY isn't set): ${emails.length} email(s) not sent.`);
    return { status: "skipped", sent: 0, error: "RESEND_API_KEY isn't set, so no emails were sent." };
  }
  if (emails.length === 0) return { status: "sent", sent: 0 };

  let sent = 0;
  const errors: string[] = [];
  const batches = chunk(emails, BATCH_SIZE);
  for (const [i, batch] of batches.entries()) {
    try {
      const response = await fetch(RESEND_BATCH_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          "Content-Type": "application/json",
          "User-Agent": "fractals-of-iris-website",
          ...(idempotencyKey ? { "Idempotency-Key": `${idempotencyKey}-${i}`.slice(0, 256) } : {}),
        },
        body: JSON.stringify(
          batch.map((e) => ({ from: config.from, to: [e.to], subject: e.subject, html: e.html, text: e.text, headers: e.headers })),
        ),
      });
      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        errors.push(`Batch ${i + 1}: ${response.status} ${detail.slice(0, 300)}`);
        continue;
      }
      const json = (await response.json().catch(() => null)) as { data?: unknown[] } | null;
      sent += Array.isArray(json?.data) ? json.data.length : batch.length;
    } catch (e) {
      errors.push(`Batch ${i + 1}: ${e instanceof Error ? e.message : String(e)}`);
    }
    // Stay well under Resend's 10 requests per second.
    if (i < batches.length - 1) await new Promise((r) => setTimeout(r, 250));
  }

  if (errors.length) console.error("Some notification emails failed:", errors.join(" | "));
  const status = errors.length === 0 ? "sent" : sent > 0 ? "partial" : "failed";
  return { status, sent, error: errors.length ? errors.join(" | ").slice(0, 1000) : undefined };
}
