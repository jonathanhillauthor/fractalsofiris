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
| 0005 | [Story files in a private Supabase bucket](0005-private-story-storage.md) | Superseded by 0012 (story text) |
| 0006 | [Membership plans, libraries, and access levels are data](0006-configurable-access-as-data.md) | Accepted |
| 0007 | [No separate Node server](0007-no-separate-node-server.md) | Accepted |
| 0008 | [Project docs live outside the repo in C:\Users\batjo\dev\docs](0008-docs-outside-repo.md) | Superseded by 0010 |
| 0009 | [Material 3 built as Tailwind plus M3 tokens, with our own components](0009-material-3-with-tailwind-tokens.md) | Accepted |
| 0010 | [Project docs live inside the repo in docs/](0010-docs-inside-repo.md) | Accepted |
| 0011 | [Whole-site data model: worlds, storylines, stories, access levels](0011-whole-site-data-model.md) | Accepted |
| 0012 | [Story text in the database (story_bodies), not in storage files](0012-story-text-in-database.md) | Accepted |
| 0013 | [Testing migrations and RLS with PGlite instead of a local Supabase](0013-testing-database-with-pglite.md) | Accepted |
| 0014 | [Admin area and story editing: guard, import, editor, sanitising](0014-admin-and-story-editing.md) | Accepted |
| 0015 | [Home page: content file, excerpts, latest story](0015-home-page.md) | Accepted |
| 0016 | [Subscribe page tiers and feedback](0016-subscribe-and-feedback.md) | Accepted |
| 0017 | [Polls](0017-polls.md) | Accepted |
| 0018 | [Notifications and email](0018-notifications-and-email.md) | Accepted (email sending partly superseded by 0030) |
| 0019 | [Quality checks and the development preview page](0019-quality-checks-and-dev-preview.md) | Accepted |
| 0020 | [Reading progress: one private row per reader per story](0020-reading-progress-data.md) | Accepted |
| 0021 | [Bookmarks in the reader: positions, automatic saving and opening](0021-bookmarks-in-the-reader.md) | Accepted |
| 0022 | [Asking "Move your bookmark?" when leaving](0022-move-bookmark-questions.md) | Accepted |
| 0023 | [Finish reading, the star, and story card icons](0023-finish-save-and-card-icons.md) | Accepted |
| 0024 | [My Library page and navigation](0024-my-library.md) | Accepted |
| 0025 | [Fractals Map: a placeholder with a fixed mount point, no database tables yet](0025-fractals-map-placeholder.md) | Accepted |
| 0026 | [Planet icons as world symbols, through one registry and one component](0026-planet-icons-and-world-symbol.md) | Accepted |
| 0027 | [Real world names in the database: matched by order, seed guarded, paste-in file](0027-real-world-names-in-the-database.md) | Accepted |
| 0028 | [World frames with planet icons, contrast-aware world colours, picker and redirects](0028-world-frame-colours-and-redirects.md) | Accepted |
| 0029 | [Iris and Shgoyar become the purple worlds](0029-iris-purple-world-colours.md) | Accepted |
| 0030 | [Kit sends story emails; Resend sends login emails](0030-kit-for-story-emails.md) | Accepted |
| 0031 | [The site creates story emails in Kit](0031-site-creates-kit-emails.md) | Accepted |
| 0032 | [Story years, suggested pre-reads, and private account names](0032-story-years-prereads-private-names.md) | Accepted |
| 0033 | [Pop-ups for worlds without stories, and full screen map on iPhones](0033-world-popups-and-phone-map.md) | Accepted |
| 0034 | [Story places: the author's private dots from the sky viewer](0034-story-places.md) | Accepted |
