# 0034. Story places: the author's private dots from the sky viewer

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

Jonathan wants to mark spots on the twelve worlds in the sky viewer (`/sky/` in the `fractal-orbital` repo), name them, and come back to them later from any computer. The viewer is a separate site without a database of its own.

## Decision

- One table, `story_places`: world number (1 to 12), name, latitude and longitude. A place is only a location. It doesn't remember a date.
- The sky viewer talks to Supabase directly from the browser, with the project's address and publishable key (both safe to be public) and Jonathan's normal website account. This site has no page or code for it.
- Row-level security: only accounts with the author role can use the table, and each account sees only its own rows. The database fills in the owner, which can't be set or changed from outside.

## Alternatives considered

- **Saving in the browser only:** simpler, but places would stay on one computer, and Jonathan uses several.
- **Sharing this site's sign-in:** browsers keep the two sites' sign-ins apart because they have different addresses, so the viewer needs its own sign-in once per browser.
- **A separate storage service:** another account and key to look after, with no gain.

## Consequences

- Needs `supabase/story-places.sql` to be run once. Until then the viewer says the table is missing.
- The preview and live versions of the viewer share the same places.
