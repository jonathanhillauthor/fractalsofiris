import { escapeHtml } from "@/lib/import/plain-text";

export type NotificationEmailInput = {
  title: string;
  body: string;
  /** Full address of the page the email points to, if any. */
  url: string | null;
  /** Full address of this person's "turn off emails" page. */
  unsubscribeUrl: string;
  siteUrl: string;
};

// A plain, readable email: works in every mail app and in dark mode, no images.
export function notificationEmail({ title, body, url, unsubscribeUrl, siteUrl }: NotificationEmailInput) {
  const subject = title;
  const text = [
    title,
    "",
    body,
    url ? `\nRead more: ${url}` : "",
    "",
    "—",
    "Fractals of Iris",
    siteUrl,
    "",
    `Don't want these emails? Turn them off: ${unsubscribeUrl}`,
  ]
    .filter((line, i, all) => !(line === "" && all[i - 1] === ""))
    .join("\n");

  const button = url
    ? `<p style="margin:24px 0"><a href="${escapeHtml(url)}" style="display:inline-block;background:#4B2E83;color:#ffffff;text-decoration:none;padding:10px 24px;border-radius:999px;font-weight:600">Read more</a></p>`
    : "";
  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:24px;background:#f6f4fa;font-family:Roboto,Arial,sans-serif;color:#1c1b20">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px">
<p style="margin:0 0 16px;font-size:14px;color:#5f5b66">Fractals of Iris</p>
<h1 style="margin:0 0 12px;font-family:Georgia,serif;font-weight:400;font-size:26px;line-height:1.3">${escapeHtml(title)}</h1>
${body ? `<p style="margin:0;font-size:16px;line-height:1.6;white-space:pre-line">${escapeHtml(body)}</p>` : ""}
${button}
</div>
<p style="max-width:560px;margin:16px auto 0;font-size:12px;line-height:1.5;color:#5f5b66;text-align:center">
You're getting this because you have an account at <a href="${escapeHtml(siteUrl)}" style="color:#4B2E83">Fractals of Iris</a>.
<a href="${escapeHtml(unsubscribeUrl)}" style="color:#4B2E83">Turn off these emails</a>.
</p>
</body>
</html>`;
  return { subject, html, text };
}

/**
 * The body of a story / poll / announcement email sent through Kit (decision
 * 0031). Kit wraps it in the account's email template, which adds the
 * unsubscribe link and postal address, so this is only the middle part.
 */
export function kitBroadcastContent({ title, body, url }: { title: string; body: string; url: string | null }) {
  const button = url
    ? `<p style="margin:24px 0"><a href="${escapeHtml(url)}" style="display:inline-block;background:#4B2E83;color:#ffffff;text-decoration:none;padding:10px 24px;border-radius:999px;font-weight:600">Read it on Fractals of Iris</a></p>`
    : "";
  return [
    `<h1 style="margin:0 0 12px;font-family:Georgia,serif;font-weight:400;font-size:26px;line-height:1.3">${escapeHtml(title)}</h1>`,
    body ? `<p style="margin:0;font-size:16px;line-height:1.6;white-space:pre-line">${escapeHtml(body)}</p>` : "",
    button,
  ]
    .filter(Boolean)
    .join("\n");
}
