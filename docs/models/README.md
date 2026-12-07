# Decision records (C:\Users\batjo\dev\docs\models)

"Models" here means **decision records**, not database or data models.

Each file records one significant decision: what we chose, why, and what it means for the project. They give future work (and future Claude sessions) the reasoning behind the code.

This folder lives in the code repository at `docs/models` (see 0010).

## Format

Files are numbered in order: `NNNN-short-name.md` (e.g. `0009-payment-provider.md`). Each contains:

- **Status:** `Accepted`, or `Superseded by NNNN`
- **Date:** when the decision was made (YYYY-MM-DD)
- **Context:** the situation and forces at play
- **Decision:** what we chose
- **Alternatives considered:** what else we looked at and why not
- **Consequences:** what follows, good and bad

## Rules

- **Never rewrite an accepted decision.** If we change course, write a new record and change only the old record's Status line to `Superseded by NNNN`.
- Add every new record to the index below.

## Index

| #    | Decision | Status |
| ---- | -------- | ------ |
| 0001 | [Next.js (App Router, TypeScript, Tailwind) instead of a Vite SPA](0001-nextjs-app-router.md) | Accepted |
| 0002 | [Supabase for auth, Postgres database, and file storage](0002-supabase-backend.md) | Accepted |
| 0003 | [Vercel hosting with GitHub auto-deploys](0003-vercel-hosting.md) | Accepted |
| 0004 | [Material 3 as the design system](0004-material-3-design-system.md) | Accepted |
| 0005 | [Story files in a private Supabase bucket](0005-private-story-storage.md) | Accepted |
| 0006 | [Membership plans, libraries, and access levels are data](0006-configurable-access-as-data.md) | Accepted |
| 0007 | [No separate Node server](0007-no-separate-node-server.md) | Accepted |
| 0008 | [Project docs live outside the repo in C:\Users\batjo\dev\docs](0008-docs-outside-repo.md) | Superseded by 0010 |
| 0009 | [Material 3 built as Tailwind plus M3 tokens, with our own components](0009-material-3-with-tailwind-tokens.md) | Accepted |
| 0010 | [Project docs live inside the repo in docs/](0010-docs-inside-repo.md) | Accepted |
