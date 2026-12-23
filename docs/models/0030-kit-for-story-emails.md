# 0030. Kit sends story emails; Resend sends login emails

- **Status:** Accepted
- **Date:** 2026-12-16

## Context

Decision 0018 had the site email every subscriber itself through Resend. Resend's free plan allows only 100 emails a day, and Supabase's sign-up, magic-link and password-reset emails will also go through Resend (as Supabase's custom SMTP), so one announcement to more than about 100 fans would use up the day's allowance and block logins. Jonathan compared email services (December 2026) and chose Resend for login emails and Kit for announcements: Kit is free up to 10,000 subscribers and has an email editor, and keeping the two apart follows Supabase's advice to separate login email from bulk email.

## Decision

- **Login emails** go from Supabase through Resend's SMTP (set in the Supabase dashboard, not in code).
- **Story, poll and announcement emails are written and sent in Kit.** When `KIT_API_KEY` is set, `notifySubscribers` still makes the on-site notification (popup and bell) but sends no email, and the admin is told to send it from Kit. Without the key, the 0018 behaviour stays as it was.
- **The site keeps Kit's list up to date** (`lib/kit.ts`, Kit API v4 with an API key):
  - After someone follows an email link (sign-up confirmation or magic link) or signs in with their password, if "Email me about new stories and polls" is on, they're added to Kit (with their display name as first name, and the optional `KIT_TAG_ID` tag).
  - Turning that setting off on /account unsubscribes them in Kit; turning it on adds them again (Kit may keep someone who was unsubscribed as unsubscribed; it treats that as their choice).
  - These calls run with `after()`, so they never slow down a sign-in, and failures are only logged.
- **Kit's own unsubscribe link is the main way out.** Kit doesn't tell the site, so the /account switch can still say "on" for someone who unsubscribed in Kit. That's harmless: the site sends no emails, and Kit won't re-subscribe someone who unsubscribed through Kit.

## Alternatives considered

- **Keep the site's own sender on Resend Pro ($20 a month):** already built and nothing to sync, but it costs money from about 90 subscribers and shares limits with login emails.
- **Kit webhooks to sync unsubscribes back to the site:** keeps the switch accurate, but needs a public endpoint with signature checks. Worth adding if the mismatch confuses people.
- **Brevo or Amazon SES:** cheaper above 10,000 subscribers. Switching later means exporting the list from Kit; with SES, the 0018 sender could be pointed at SES instead.

## Consequences

- Jonathan writes announcement emails in Kit after publishing (the site still shows the popup and bell).
- Above 10,000 subscribers Kit's paid plan costs about $170–200 a month; that's the point to reconsider (see Alternatives).
- Accounts made before `KIT_API_KEY` was set aren't in Kit until they next sign in from an email link or flip the switch; import them once with Kit's CSV import if needed.
