# 0031. The site creates story emails in Kit

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

After decision 0030, Jonathan had to write each story, poll or announcement email in Kit by hand after publishing on the site. He wanted it to go out automatically when he publishes.

## Decision

- When a notification is sent with email on (publishing a story with "Notify subscribers", opening a poll, or an announcement) and Kit is set up, the site creates a Kit broadcast through API v4 (`POST /v4/broadcasts`) with the title as the subject, the summary as preview text and body, and a "Read it on Fractals of Iris" button. Kit's email template adds the unsubscribe link and postal address.
- It goes to all Kit subscribers, isn't published to the web (`public: false`), and is **scheduled 10 minutes after publishing** by default, so there's time to fix or cancel it in Kit. `KIT_BROADCAST_MODE=draft` leaves a draft instead; `KIT_BROADCAST_DELAY_MINUTES` changes the wait.
- Creating it needs a separate Kit key with Full access (`KIT_BROADCAST_API_KEY`). The everyday subscriber key (`KIT_API_KEY`) stays unable to send. Without the broadcast key, nothing changes from 0030 (emails are written in Kit by hand).
- The admin's message says when Kit will send it, or that a draft is waiting, or that creating it failed.

## Alternatives considered

- **Kit's RSS-to-email automation:** no code, but needs a paid Kit plan and an RSS feed.
- **Send immediately:** Kit's API schedules or drafts. A short delay also gives a safety window.

## Consequences

- A typo or a mistaken publish goes out unless it's caught within the delay.
- Unpublishing a story doesn't cancel its email; cancel it in Kit → Broadcasts.
- Not tested against the live Kit API from the cloud (api.kit.com isn't reachable there); first check is a test announcement from /admin/notifications.
