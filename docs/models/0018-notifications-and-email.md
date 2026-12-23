# 0018. Notifications and email

- **Status:** Accepted (who sends announcement emails: superseded by 0030)
- **Date:** 2026-12-07

## Context

Work order 3 Stage 9: in-site notifications (popup on load, bell with unread count) for new stories, polls and announcements; email to everyone who hasn't opted out, through Resend's free plan; the site must work with no email key; an account setting; an unsubscribe link in every email; a log of what went out.

## Decision

- **One `notifications` row per event**, seen by every signed-in account; a person's "seen" marks are rows in `notification_reads`. People only see notifications sent after they joined. The bell lists the latest 20.
- **Popup:** when a signed-in person loads a page with unread notifications, a dialog ("What's new") lists them. Closing it, or following a link in it, marks them seen. The bell shows the count (red badge) and the recent list. The admin's own notifications are marked seen for them when sent.
- **Email through Resend's HTTP API with plain `fetch`** (`lib/email`), no npm package: it's one endpoint (`POST /emails/batch`, up to 100 emails per request), and fewer dependencies is simpler. Each email goes to one person (nobody sees other addresses), in batches of 100, a quarter-second apart (Resend allows 10 requests per second). An idempotency key stops a retried batch going out twice.
- **No key, no problem:** without `RESEND_API_KEY`, nothing is sent, the server logs it, an `email_log` row says "skipped", and the admin sees a notice. `EMAIL_FROM` defaults to Resend's test sender `onboarding@resend.dev`.
- **Recipients** come from a database function only the admin may call (emails live in Supabase's private `auth.users`): confirmed accounts with "Email me about new stories and polls" on (the default).
- **Unsubscribing:** every email has a personal link to `/unsubscribe?token=…`. The page asks for one click (email scanners open links by themselves, which would otherwise unsubscribe people). Emails also carry `List-Unsubscribe` and `List-Unsubscribe-Post` headers, so mail apps' own Unsubscribe button works in one click (`POST /api/unsubscribe`). The setting can be switched back on at `/account#notifications`.
- **Email log:** one row per send (subject, recipients, how many sent, status sent / partly sent / failed / skipped, error), shown on `/admin/notifications` under each notification.
- **Sending happens during the admin's click** (publishing, opening a poll, sending an announcement). Fine for hundreds of fans; see Consequences.

## Alternatives considered

- **The `resend` npm package:** official and well maintained, but adds a dependency for one HTTP call.
- **A queue or background job for email:** more robust for large lists, but more moving parts than this site needs now.
- **Unsubscribe straight from the link (no button):** one less click, but email scanners would unsubscribe people by accident.

## Consequences

- **Resend's free plan allows 100 emails a day and 3,000 a month.** With more than 100 confirmed fans, one notification would hit the daily limit; the log then shows "partly sent". Until a domain is verified in Resend, emails can only go to Jonathan's own address (all others fail, and the log says so).
- With thousands of fans, sending should move to a background job (e.g. Vercel Queues) so the admin's click doesn't wait.
- Removing a notification takes it off the site; emails already sent stay sent.
