@AGENTS.md

# Fractals of Iris

Author website for Jonathan Hill. The owner is new to web development: explain what you're doing in plain language as you go.

## Stack

- **Next.js 16** (App Router, TypeScript, Tailwind CSS v4, no `src/` folder). This version differs from older Next.js; read the docs in `node_modules/next/dist/docs/` before writing code (see AGENTS.md).
  - `cacheComponents: true` is on in `next.config.ts`: anything that reads request data (`cookies()`, `headers()`, uncached fetches, Supabase calls for the current user) must sit inside a `<Suspense>` boundary.
  - `middleware.ts` is now called `proxy.ts` in Next 16.
- **Supabase** for auth, database (Postgres) and storage.
  - `lib/supabase/client.ts`: `createClient()` for Client Components (browser).
  - `lib/supabase/server.ts`: `await createClient()` for Server Components, Server Actions and Route Handlers (uses cookies from `next/headers`).
  - Not yet added: a `proxy.ts` that refreshes the auth session on each request. Add it (per Supabase's @supabase/ssr Next.js guide) when building login.
- **Material 3** design language for the UI.
- **Hosting:** Vercel, connected to GitHub repo `jonathanhillauthor/fractalsofiris`. Every push to `main` auto-deploys to production.
- **Dev environment:** Windows, PowerShell.

## Environment variables

Set in `.env.local` (git-ignored) and in Vercel (Production + Preview):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

**Never put secret keys in code or commits.** The publishable key is safe in the browser; the Supabase secret / service-role key is not. If one is ever needed, use a server-only variable without the `NEXT_PUBLIC_` prefix, stored only in `.env.local` and Vercel.

## Planned features (not built yet)

- Public site (author info, books, news).
- Free fan accounts, plus configurable paid membership plans.
- Story libraries with access levels (free / members / specific plans) that the owner can change without code changes (store in the database, enforce with Supabase Row Level Security).
- Stories stored in a **private** Supabase Storage bucket and read on-site (never public file links).
- Polls that fans can respond to.
- Later: fan posts, and an AI-voice audiobook.

## How we work: `docs/`

### Work orders: `docs/instructions/`

Temporary work orders and reference material. Everything in this folder is git-ignored except `README.md` and `_TEMPLATE.md`.

- Each work order is `docs/instructions/YYYY-MM-DD-short-name.md` (copied from `_TEMPLATE.md`). Its screenshots and mockups go in a subfolder with the same name.
- When the author points you to a work order, **read it and everything it references before starting.**
- When done, **show the "Done when" checklist with each item checked off** (explain any that aren't).
- **Only after the author confirms:** delete the work order and its subfolder, and record any architectural decision it produced in `docs/models/`.

### Decision records: `docs/models/`

**"Models" here means architectural decision records, not database or data models.**

- One numbered file per decision: `docs/models/NNNN-short-name.md` with Status (`Accepted` / `Superseded by NNNN`), Date, Context, Decision, Alternatives considered, Consequences.
- **Never rewrite an accepted decision.** To change course, write a new record and change only the old one's Status to `Superseded by NNNN`.
- Keep the index in `docs/models/README.md` up to date.
- Check the existing records before proposing changes that touch their areas.

## Temporary

- `app/supabase-test/` is a connection check page. Delete it once real Supabase features exist.
