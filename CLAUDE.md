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
  - `proxy.ts` + `lib/supabase/proxy.ts`: refresh the auth session on every request and send signed-out visitors away from protected paths (`PROTECTED_PATHS`).
  - Use `supabase.auth.getClaims()` (not `getSession()`) to check who is signed in; `lib/profile.ts` → `getCurrentUser()`.
  - Email links land on `/auth/confirm` (sign-up, magic link) or `/auth/reset` (password reset); both accept `token_hash`+`type` and `code`.
  - **Database changes go through Supabase CLI migrations** in `supabase/migrations` (CLI v3, pinned in devDependencies; run as `npx supabase ...`). Run `npx supabase skill display` and `npx supabase skill display migrations` before using it; v3 differs from older docs. Create files with `supabase migration new`, dry-run `db push` first, and get the author's approval before any change to the hosted project. No Docker locally, so there is no local Supabase stack.
  - **Never `supabase config push`** without checking `supabase config diff` first: `supabase/config.jsonc` declares many settings, and pushing local defaults could turn off email confirmation or MFA on the hosted project. Auth URLs and email templates are set in the Supabase dashboard.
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

## How we work: `..\docs`

Working documents live **outside this repo** in `..\docs` (`C:\Users\batjo\dev\docs`), so nothing there is committed. Launch Claude Code from the repo folder with:

```
claude --add-dir ..\docs
```

If `..\docs` isn't accessible in a session, say so and ask the author to relaunch with that flag. Decision record 0008 explains why the docs live there.

### Every session

1. Read this file, `..\docs\models\README.md`, and any decision records relevant to the work.
2. List the work orders in `..\docs\instructions` (ignore `README.md` and `_TEMPLATE.md`) and say which one you'll start with: **oldest first** unless the author says otherwise.
3. Read that work order and **everything it references**, then give a short plan and list anything the author must do themselves (dashboards, passwords, accounts) **before writing code**.
4. Build it step by step, explaining in plain language.
5. When done, **show the "Done when" checklist with each item checked off** (explain any that aren't).
6. **Only after the author confirms:** delete the work order and its subfolder, write any new decision records in `..\docs\models`, and update the index.

### Work orders: `..\docs\instructions\`

- Each work order is `YYYY-MM-DD-short-name.md` (copied from `_TEMPLATE.md`). Its screenshots and mockups go in a subfolder with the same name.

### Decision records: `..\docs\models\`

**"Models" here means architectural decision records, not database or data models.**

- One numbered file per decision: `NNNN-short-name.md` with Status (`Accepted` / `Superseded by NNNN`), Date, Context, Decision, Alternatives considered, Consequences.
- **Never rewrite an accepted decision.** To change course, write a new record and change only the old one's Status to `Superseded by NNNN`.
- Keep the index in `..\docs\models\README.md` up to date.
- Check the existing records before proposing changes that touch their areas.

