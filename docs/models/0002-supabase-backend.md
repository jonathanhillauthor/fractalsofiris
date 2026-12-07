# 0002. Supabase for auth, Postgres database, and file storage

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The site needs user accounts (fans and the author), a database for memberships, libraries, stories, polls and posts, and private file storage for story files. A solo author with limited time shouldn't have to run or secure their own database server.

## Decision

Use **Supabase** as the backend: Supabase Auth for accounts, its hosted **Postgres** database for data, and Supabase **Storage** for files. Connect from Next.js with `@supabase/ssr` via the helpers in `lib/supabase/client.ts` (browser) and `lib/supabase/server.ts` (server, cookie-based sessions).

## Alternatives considered

- **Firebase:** Similar convenience, but a NoSQL document database fits relational data (plans ↔ libraries ↔ stories ↔ users) less naturally, and has no SQL-level access rules.
- **Separate services (e.g. Auth0/Clerk + a hosted Postgres + S3):** More flexibility, but more accounts, bills and integration work.
- **Self-hosted database and auth:** Most control, but far more operational and security burden.

## Consequences

- One provider covers auth, data and files. Access rules can be enforced in the database itself with Row Level Security (RLS), which every table must have enabled.
- Only the **publishable** key is used in the app (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`). Any secret/service-role key must stay server-only and never be committed.
- A `proxy.ts` session-refresh step is needed once login is built.
- We depend on Supabase's pricing and availability. Because it is standard Postgres, the data could be moved elsewhere if necessary.
