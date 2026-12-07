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

## Stage 1: Theme and components (12:50–13:20)

**Done**
- Decision [0009](../models/0009-material-3-with-tailwind-tokens.md): Material 3 as Tailwind plus M3 tokens.
- Colours generated from the three source colours in `lib/theme/source-colors.ts` (one file to change them). Light and dark schemes, all M3 colour roles as CSS variables mapped into Tailwind. Tailwind's own colour palette is switched off so components can't hard-code colours.
- Light/dark: follows the system by default, toggle remembers the choice, inline script prevents a flash of the wrong theme.
- Fonts: Literata (reading serif) and Roboto (interface). M3 type scale, corner shapes, elevation shadows and hover/focus "state layers".
- Components in `components/ui/`: buttons (filled, tonal, outlined, text, elevated, danger, icon), text field, select, checkbox, card, dialog, top app bar, navigation drawer, snackbar, avatar, menu, badge, theme toggle.
- Tests for the colour scheme (every role present; white text on primary passes WCAG AAA contrast).

**Problems / workarounds**
- `@material/material-color-utilities` 0.4.0 has a broken internal import that fails outside a bundler; pinned to 0.3.0 instead.

**Skipped:** nothing.

## Stage 2: Shell and account pages (13:20–13:50)

**Done**
- New header: logo placeholder (`components/site/logo.tsx`, with instructions for swapping in a real image), "Fractals of Iris", nav links Home / Story Library / Subscribe, and on the right Join free (signed out) or Subscribe (signed in), the theme toggle, and Sign in or the avatar menu (Account, Admin for the author, Sign out). The session is read on the server, so the header is right on first load.
- Phones: the nav moves into a slide-in drawer (menu button at the top left). A "Skip to content" link for keyboard users.
- Footer: copyright line only.
- `/login`, `/signup`, `/forgot-password`, `/update-password` and `/account` moved onto the new components. Their logic (the Server Actions in `app/auth/actions.ts` and `app/account/actions.ts`) is unchanged.
- Added `scripts/screenshot.mjs` (uses the installed Chrome through `playwright-core`) to check pages at 360px and desktop in both themes.

**Not tested:** the signed-in header (avatar menu) and `/account` while signed in, because there's no test account I can use unattended (signing one up would change the hosted database and send email). The code paths are the same as before; only the styling changed.
