# Progress log: Whole site, version 1

Work order: [2026-12-07-whole-site-v1.md](../instructions/2026-12-07-whole-site-v1.md). Branch: `whole-site-v1` (not pushed).
Times are local (Mountain Time).

## Stage 0: Prepare (12:30–12:50)

**Done**
- Read CLAUDE.md, AGENTS.md, decisions 0001–0008, work order 1, the git log and all the code.
- Working tree was clean on `main` (nothing of Jonathan's left uncommitted). Created branch `whole-site-v1`.
- Work order 1 check: all its pages and code are present (sign-up, password and magic-link sign-in, forgot/update password, sign out, `/account` with profile edit and avatar upload, the `profiles` migration with `role` and `is_author()`). Nothing missing in the code. Its email-based tests (magic link on the live site, password reset) were still waiting on Supabase's email rate limit last session; they can't be run unattended, so they stay on Jonathan's list.
- Work order 2 (site shell) was never run, and no trace of it is in the code.
- Added the `vitest` test runner (`npm test`). It needed newer Node type definitions (`@types/node` 20 → 24) because this computer runs Node 26.
- Docs now live inside the repo (`docs/`), as Jonathan committed them in `f9c154b` and this work order writes reports there. Recorded as decision [0010](../models/0010-docs-inside-repo.md), which supersedes 0008. Updated CLAUDE.md to match.
- No Docker on this computer, so a local Supabase can't run. Database migrations will be tested another way (see Stage 3).

**Skipped:** nothing.
