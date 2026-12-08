# 0016. Subscribe page tiers and feedback

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

Work order 3 Stage 7: a Subscribe page with a free tier and a "coming soon" paid tier, built so more tiers can be added later, plus a feedback form ("What would you like to see in the paid version?") whose messages Jonathan reads in the admin area.

## Decision

- **Tiers come from one list in code:** `content/subscription-tiers.ts`. Each entry (name, price, description, benefits, available or coming soon, join link) becomes one card. Not a database table yet: until payments exist a paid tier can't do anything, so editing it on /admin would add screens without adding ability. When paid plans arrive (with a payment provider), the tiers should move into the database next to the access levels (decision 0011).
- **Feedback goes into the `feedback` table** through a Server Action. Anyone can add a message; only the admin can read, mark read or unread, archive or delete (row-level security). Signed-in fans are attached automatically (their account email is stored with the message so Jonathan can reply); visitors may leave an email.
- **Spam:** a hidden "honeypot" field. If it's filled in, the action pretends to succeed and saves nothing. The database also limits message length (2000 characters) and checks email format. No CAPTCHA.
- **No email** is sent for feedback (as the work order says); the unread count shows on the admin dashboard.

## Alternatives considered

- **Tiers in the database now:** more flexible, but nothing to configure until payments exist.
- **A CAPTCHA (e.g. Cloudflare Turnstile):** stronger against spam, but needs an account and keys. Worth adding if spam gets through.

## Consequences

- Adding or renaming a tier is a small code edit and a deploy.
- A determined spammer could still post; Jonathan can delete or archive messages, and a rate limit or CAPTCHA can be added later.
