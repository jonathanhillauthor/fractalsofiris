import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { siteUrl } from "@/lib/config";
import type { Database, NotificationKind } from "@/lib/database.types";
import { sendEmails, type OutgoingEmail } from "@/lib/email";
import { kitBroadcastContent, notificationEmail } from "@/lib/email/templates";
import { createKitBroadcast, kitConfig } from "@/lib/kit";

export type NewNotification = {
  kind: NotificationKind;
  title: string;
  body?: string;
  /** A path on this site, e.g. /stories/the-first-door */
  link?: string | null;
  /** Also email everyone who hasn't turned emails off. */
  email?: boolean;
};

export function unsubscribeUrls(token: string) {
  const base = siteUrl();
  return {
    // The page people open from the email (it asks them to confirm).
    page: `${base}/unsubscribe?token=${token}`,
    // Mail apps' own "Unsubscribe" button posts here (one click, RFC 8058).
    oneClick: `${base}/api/unsubscribe?token=${token}`,
  };
}

/**
 * Tells every account about something new: a notification row (the popup and
 * the bell read it) and, if asked, an email to everyone who hasn't turned
 * emails off. Every email attempt is written to email_log. Must be called with
 * the admin's database client. Returns a short message for the admin.
 */
export async function notifySubscribers(supabase: SupabaseClient<Database>, n: NewNotification) {
  const title = n.title.trim().slice(0, 200);
  const body = (n.body ?? "").trim().slice(0, 1000);
  const link = n.link ?? null;
  // With Kit set up, Kit sends the emails (decision 0030); the site only shows
  // the notification, so subscribers never get the same news twice.
  const viaKit = !!n.email && !!kitConfig();
  const sendEmail = !!n.email && !viaKit;

  const { data, error } = await supabase
    .from("notifications")
    .insert({ kind: n.kind, title, body, link, email_requested: sendEmail })
    .select("id")
    .single();
  if (error) return { ok: false, message: `The notification couldn't be saved: ${error.message}` };

  // The admin wrote it, so it shouldn't pop up for them.
  const { data: claims } = await supabase.auth.getClaims();
  if (claims?.claims) {
    await supabase
      .from("notification_reads")
      .upsert({ notification_id: data.id, user_id: claims.claims.sub }, { onConflict: "notification_id,user_id", ignoreDuplicates: true });
  }

  if (viaKit) {
    const url = link ? `${siteUrl()}${link}` : null;
    const result = await createKitBroadcast({
      subject: title,
      previewText: body || title,
      content: kitBroadcastContent({ title, body, url }),
      description: `${n.kind}: ${title}`,
    });
    const site = "Subscribers will see it on the site";
    if (result.status === "scheduled") {
      const minutes = Math.max(1, Math.round((result.sendAt.getTime() - Date.now()) / 60_000));
      return {
        ok: true,
        id: data.id,
        message: `${site}, and Kit will email them in about ${minutes} minutes. To change or cancel it, go to Kit → Broadcasts before then.`,
      };
    }
    const message = {
      draft: `${site}. The email is waiting as a draft in Kit → Broadcasts: check it and click Send.`,
      skipped: `${site}. Send the email from Kit.`,
      failed: `${site}, but the email couldn't be created in Kit, so send it from Kit by hand.`,
    }[result.status];
    return { ok: true, id: data.id, message };
  }
  if (!sendEmail) return { ok: true, id: data.id, message: "Subscribers will see it on the site." };

  const { data: recipients, error: recipientsError } = await supabase.rpc("get_email_recipients");
  if (recipientsError) {
    await supabase.from("email_log").insert({ notification_id: data.id, subject: title, status: "failed", recipients: 0, sent: 0, error: recipientsError.message });
    return { ok: true, id: data.id, message: "Subscribers will see it on the site, but the email list couldn't be loaded (see the email log)." };
  }

  const url = link ? `${siteUrl()}${link}` : null;
  const emails: OutgoingEmail[] = (recipients ?? []).map((r) => {
    const unsubscribe = unsubscribeUrls(r.unsubscribe_token);
    return {
      to: r.email,
      ...notificationEmail({ title, body, url, unsubscribeUrl: unsubscribe.page, siteUrl: siteUrl() }),
      headers: {
        "List-Unsubscribe": `<${unsubscribe.oneClick}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    };
  });

  const result = await sendEmails(emails, `notification-${data.id}`);
  await supabase.from("email_log").insert({
    notification_id: data.id,
    subject: title,
    status: result.status,
    recipients: emails.length,
    sent: result.sent,
    error: result.error ?? null,
  });

  const site = "Subscribers will see it on the site";
  const message = {
    skipped: `${site}. Emails weren't sent because email isn't set up yet (RESEND_API_KEY).`,
    sent: `${site}, and ${result.sent} email${result.sent === 1 ? " was" : "s were"} sent.`,
    partial: `${site}. ${result.sent} of ${emails.length} emails were sent; see the email log on Notifications.`,
    failed: `${site}, but the emails failed; see the email log on Notifications.`,
  }[result.status];
  return { ok: true, id: data.id, message };
}
