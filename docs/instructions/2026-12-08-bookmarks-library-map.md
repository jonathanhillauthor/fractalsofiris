# Work order 4: Bookmarks, My Library, Finished stories and Fractals Map

**Date:** 2026-12-08
**Follows:** 2026-12-07-whole-site-v1.md (work order 3, built, Jonathan is happy with it)

## How this run works (read first)

Same rules as work order 3. You may be running unattended, so:

1. **Never stop to ask a question.** When something is unclear, pick the option that best fits this order, record it as a decision, and keep going.
2. **Work in the stages below, in order.** At the end of each stage run `npm run lint`, `npx tsc --noEmit`, the tests and `npm run build`. Fix what fails, then commit (`stage 2: bookmarks`, etc.). The branch must build after every commit.
3. **Don't get stuck.** If one feature is blocked for more than about 30 minutes of effort, leave a clear stub that builds, log it under "Problems", move on.
4. **Progress log** at `docs/reports/2026-12-08-bookmarks-library-map-progress.md`, updated after each stage.
5. **Always finish with the final report** (Stage 6).

### Hard limits

- Work on a new branch `bookmarks-library-map`, made from the branch that holds work order 3's code (`main` if it has been merged, otherwise `whole-site-v1`). Say in the log which one you used. **Do not push, merge or deploy.**
- **Do not change the hosted Supabase project.** Migrations as files only; a *local* Supabase is fine if Docker and the CLI are installed.
- Never commit secrets. New env keys go in `.env.example` with empty values.
- **Do not change existing auth behaviour.** Accounts already exist (Supabase auth from work order 1): use them, don't add a new auth provider.
- Additive migrations only (no dropping or renaming tables or columns).
- Jonathan is on Windows with PowerShell. Any command for him must be in PowerShell form.

### Decisions

Record every real choice in the decisions folder, continuing from the last number used by work order 3. Short: the choice, the options, why.

## What Jonathan asked for (his answers, decided)

- Bookmarks are for **signed-in accounts only**. Signed-out readers get none, and see no bookmark, star or check icons.
- **One manual bookmark per story**, plus one automatic "where you left off" position.
- **Manual beats automatic.** If there's no manual bookmark, the site saves an automatic one as they read. If there is a manual bookmark and they read **a good distance past it**, ask as they leave whether to move the bookmark to where they left off.
- Opening a story with a bookmark shows a **Resume from bookmark / Start from the beginning** choice, but the **default is the bookmark**: a plain click on a story card, or a shared link to the story, jumps to the bookmark.
- A **Finish reading** button at the bottom of every story marks it done and **clears its bookmarks**. Finished stories show a **check mark** on their story card. Design the data so a later "stories I've never read" filter is easy.
- **Saving a story** marks its story card with a **star**.
- **Bookmarking** shows a **bookmark symbol on the story card AND in the story page**.
- **My Library** page, **visible to everyone**, with **separate sections for Saved stories and Continue reading**. Signed-out visitors see a message "Sign in to save and bookmark stories" with links to sign in and sign up instead of the lists. (Changed 2026-12-08: it was signed-in only in the first draft.)
- **Fractals Map**: a new page linked from the top bar (and the mobile drawer) and from Home. For now a placeholder for a future orbital visualiser of the **fictional** Fractals of Iris planets, built so the future code drops straight in.

## Spec

### 1. Reading position model

Story text is stored as sanitized HTML and can be edited in admin after people bookmark it, so a position must survive small edits.

- A position is: `block_index` (index of the top-level block element: paragraph, heading, scene break), `char_offset` inside that block (0 is fine for v1), a `snippet` (first ~60 characters of that block's text) and `progress` (0 to 1, how far down the story).
- To restore: try `block_index`; if that block's text doesn't start with `snippet`, search for the block whose text best matches `snippet`; if none, fall back to `progress`. Put this in `lib/reading/position.ts` with unit tests (exact match, block moved after an edit, block deleted, empty story).
- The reader adds `data-block="N"` to each top-level block when rendering (server side, after sanitizing) so the client can find them.
- "Current position" = the first block whose top is at or below the top of the reading area (below the sticky header).

### 2. Database (one new migration, plus append to a combined file)

Add `story_progress` (or a better name, recorded):

| column | notes |
|---|---|
| `user_id` | references auth users / profiles, part of primary key |
| `story_id` | references stories, on delete cascade, part of primary key |
| `manual_block_index`, `manual_char_offset`, `manual_snippet`, `manual_progress`, `manual_set_at` | null when no manual bookmark |
| `auto_block_index`, `auto_char_offset`, `auto_snippet`, `auto_progress`, `auto_updated_at` | latest automatic position |
| `saved_at` | null = not saved (star) |
| `finished_at` | null = not finished (check mark) |
| `last_opened_at` | for sorting Continue reading |
| `prompt_pending` | boolean, see "Leaving the story" |

- One row per user per story. RLS: a user can only select, insert, update and delete their own rows. Admins get no extra access (it's personal reading data).
- Index on `(user_id, last_opened_at desc)`.
- Also write `supabase/bookmarks-library-map-all.sql`, safe to paste into the Supabase SQL editor on his current database, and update the TypeScript database types.
- Data functions in `lib/reading/` (server side): get progress for one story, get progress for a list of stories (for cards, one query, no N+1), set manual bookmark, clear manual bookmark, save auto position (upsert), toggle saved, finish story, un-finish story.
- "Never read" later = stories with no row, or a row with no `finished_at` and no positions. Note this in the decision.

### 3. Bookmarks in the reader (`/stories/[slug]`)

Only for signed-in users who can read the story.

- **Bookmark button** in the reader's sticky header/toolbar (M3 icon button, lucide `Bookmark` / `BookmarkCheck`), plus a keyboard shortcut is optional. Tapping it sets the manual bookmark at the current position and shows a snackbar "Bookmark saved". If there already is a manual bookmark, tapping it moves the bookmark here (snackbar "Bookmark moved"), and there's a small menu option "Remove bookmark".
- **Bookmark marker in the text:** a small bookmark ribbon icon in the margin beside the bookmarked block (on narrow screens, inline at the start of the block), coloured with the story's world colour, with an accessible label "Your bookmark".
- **Automatic bookmark:** while reading, save the current position (debounced, every ~10 seconds of scrolling and on `visibilitychange` to hidden / `pagehide`, using `navigator.sendBeacon` or `fetch` with `keepalive` to a route handler). Always store the auto position, even when a manual bookmark exists, because it's needed for the "moved a good distance" check.
- **Good distance:** the auto position is **at least 5 blocks and at least 300 words past** the manual bookmark (whichever is reached last). Keep both numbers in one config file. Moving backwards never prompts.

### 4. Leaving the story with a manual bookmark you've read past

Browsers don't allow a custom question when someone closes the tab, so use two parts:

- **Leaving inside the site** (clicking a link, back button, the header): if the reader is a good distance past their manual bookmark, show an M3 dialog before navigating: **"Move your bookmark to where you left off?"** with **Move bookmark** (moves it, then navigates), **Keep old bookmark** (navigates) and a close/cancel (stays on the page). Ask at most once per reading visit.
- **Closing the tab, refreshing or the device sleeping:** don't use the browser's generic "leave site?" box. Instead set `prompt_pending = true` with the latest auto position. The next time they open that story, before jumping, ask the same question: "Last time you read further than your bookmark. Move your bookmark to where you left off?" (Move bookmark jumps there; Keep old bookmark jumps to the old one). Clear `prompt_pending` after either answer.

### 5. Opening a story

- Target position: manual bookmark if there is one, otherwise the auto position, otherwise the top.
- **Default jumps to the target.** A plain click on a card or a shared link to `/stories/[slug]` scrolls to the target after the text renders (respect `prefers-reduced-motion`; no smooth scroll then).
- Show a small M3 banner or snackbar at the top: **"Resumed from your bookmark"** (or "Resumed where you left off" for auto) with a **Start from the beginning** button, which scrolls to the top. It should not hide the text and should disappear after ~8 seconds or on scroll.
- `/stories/[slug]?from=start` opens at the top with no jump (for the Start from the beginning link and anywhere else it's useful). Fragment links to a heading still win over the bookmark.
- Signed-out readers and stories with no position open at the top as today.

### 6. Finish reading

- At the bottom of every story (after the text, above previous/next links), signed-in readers see a **Finish reading** filled button. It sets `finished_at`, clears manual and auto positions and `prompt_pending`, and shows "Marked as finished" with an **Undo** action in the snackbar. Then show the next story in the storyline if there is one.
- On an already-finished story the button reads **Finished ✓** (tonal), with "Mark as not finished" in a small text button.
- Opening a finished story starts at the top. If they read it again, auto positions are saved again but it **stays finished** until they un-finish it.
- Signed-out readers see a text prompt "Sign in to keep track of the stories you finish" instead, linking to sign in.

### 7. Saving a story (star)

- A star toggle (lucide `Star`, filled when saved) on each **story card** and in the **reader header**. Label "Save story" / "Saved", snackbar "Saved to My Library" / "Removed from My Library".
- Toggling on a card must not open the story (its own button, not nested inside the card link; keep valid HTML and keyboard order).

### 8. Story card status icons

Update the shared story card (used in the library, storyline lists, Home latest story and My Library) to show, for signed-in users, a small row of status icons in a corner: **star** if saved, **bookmark** if it has a manual bookmark, **check mark** if finished. Use the world colour or M3 roles, stay visible in light and dark, each with an accessible label (e.g. "Saved, Bookmarked"). An auto position alone shows no icon on the card, but the card can show a slim progress bar (nice extra). Fetch status for all cards in one query.

### 9. My Library (`/my-library`)

The Story Library already uses `/library`, so My Library lives at **`/my-library`**.

- **Visible to everyone.** No redirect. The nav link always shows.
- **Signed-out visitors** see the page heading and an M3 card in place of the two sections: **"Sign in to save and bookmark stories"**, one short line on what My Library does (save stories with a star, pick up where you left off, keep track of finished stories), a filled **Sign in** button linking to `/login?next=/my-library` and an outlined **Create a free account** button linking to `/signup?next=/my-library` (pass `next` only if the existing pages already support it; don't change auth logic to add it). Render this on the server so there's no flash of the wrong state. Query no reading data for signed-out visitors.
- After signing in from there, they land back on `/my-library` if `next` is supported.
- Add **My Library** to the header nav (after Story Library) and the mobile drawer for everyone, and to the avatar menu for signed-in users.
- Two clearly separate sections with headings:
  - **Continue reading:** stories with a manual bookmark or an auto position, not finished, newest `last_opened_at` first. Each card shows how far along they are ("About 40% read") and opens straight to their position.
  - **Saved stories:** starred stories, newest saved first. Unstarring removes it from the list (with Undo).
- A story that is both saved and in progress appears in both sections.
- Friendly empty states for each section ("Stories you start will appear here", "Tap the star on any story to save it here"), with a link to the Story Library.
- Optional if time allows: a third collapsed section **Finished** listing finished stories. Not required.
- Stories that become locked or unpublished stay hidden from the lists (respect the existing access check).

### 10. Fractals Map (`/map`)

A placeholder now, built so the future orbital visualiser drops in without layout changes.

- Route `/map`, visible to everyone, titled **Fractals Map**. Add it to the header nav, the mobile drawer, and a small teaser card on Home ("Explore the Fractals Map: coming soon").
- Page layout: heading, one-line placeholder description (in the content file, marked placeholder), then a **full-width map stage** (16:9 on desktop, taller on mobile, min height ~60vh) with a dark space-like background built from M3 surface tokens (no hard-coded colours), a few faint CSS-only placeholder orbits, and a centred "Coming soon" label.
- Below the stage, a **disabled time slider mockup** (M3 slider style) labelled "Time" with placeholder start/end labels, plus a "Coming soon" note. It should look intentional, not broken.
- **Mount point for the future code:** `components/map/FractalsMapMount.tsx`, a client component that renders the stage `div` (with a stable id `fractals-map-root`) and, when a real visualiser exists, loads it with `next/dynamic` and `ssr: false`. Until then it renders the placeholder. Define the props it will pass in `lib/map/types.ts`:
  - `planets: MapPlanet[]` (id, name, colour, symbol, optional `worldId` link to the existing worlds table, orbit parameters: `orbitRadius`, `periodDays`, `phaseDeg`, optional `parentId` for moons)
  - `time: number` (days from a chosen epoch) and `onTimeChange`
  - `onSelectPlanet?(id)`
- Put a small sample data file `lib/map/sample-planets.ts` (3 or 4 made-up placeholder planets clearly marked placeholder). **No database tables for planets yet**; record that as a decision with the reason (the visualiser isn't designed yet).
- Write `docs/fractals-map-integration.md`: a short plain-language guide on how to plug the orbital code in later (where the file goes, the props it receives, how to swap the placeholder, that it must be a client component).

### 11. Look and feel

Use the existing M3 components and tokens only (no hard-coded colours), keyboard usable, correct ARIA, 360px and desktop in both themes.

## Stages

0. **Prepare.** Read the repo, decisions, work orders and git log. Check the tree is clean (leave any uncommitted work of Jonathan's, note it). Create the branch. Start the progress log.
1. **Database and data layer.** Migration, RLS, combined SQL file, types, `lib/reading/` functions, position and "good distance" logic with unit tests.
2. **Bookmarks and opening.** Reader bookmark button and marker, auto saving, resume banner, `?from=start`, the leave dialog and the `prompt_pending` follow-up.
3. **Finish, save, card icons.** Finish reading button with undo, star toggle on cards and reader, status icons on story cards.
4. **My Library.** Page, signed-out sign-in card, nav links, both sections, empty states.
5. **Fractals Map.** Page, nav and Home links, placeholder stage and slider, mount component, types, sample data, integration doc. Then a polish pass over all new UI at 360px and desktop, both themes, keyboard only.
6. **Final report.** Always do this stage.

## Done when

- [ ] Signed-in readers can set, move and remove one manual bookmark per story, shown in the text and on the card
- [ ] Automatic position saves as they read, when they leave, and when the tab closes
- [ ] Reading well past a manual bookmark asks on leaving (in-site) or on next open (tab closed)
- [ ] Opening a story jumps to the bookmark by default, with a Start from the beginning option, and `?from=start` works
- [ ] Finish reading marks done, clears bookmarks, shows a check on the card, can be undone
- [ ] Star saves a story and shows on the card
- [ ] My Library at `/my-library`, open to everyone: signed-in users see separate Continue reading and Saved stories sections, signed-out visitors see "Sign in to save and bookmark stories" with sign in and sign up links
- [ ] Signed-out readers see none of this and nothing breaks for them
- [ ] Fractals Map page linked from the top bar, drawer and Home, with the mount component, types and integration doc
- [ ] Decisions recorded; lint, typecheck, tests and build pass on the last commit
- [ ] Final report written

## Final report

Write `docs/reports/2026-12-08-bookmarks-library-map-report.md` for Jonathan, who is not a programmer, in plain language, and add a short summary with a link at the bottom of this work order:

1. **What works**, by page.
2. **What's not done or not tested**, and why. Say whether the migration was tested on a local Supabase.
3. **Setup steps**, with exact PowerShell commands and places to click: paste `supabase/bookmarks-library-map-all.sql` into the Supabase SQL editor and run it; run the site locally; a short test script (sign in, open a story, scroll, bookmark, scroll much further, click Home and see the question, close the tab mid-story and reopen it, finish a story and see the check, star a story, open My Library, sign out and check nothing personal shows and My Library shows the sign-in message, open Fractals Map); how to review and merge, and that merging to main deploys on Vercel.
4. **Decisions made**, one line each with links.
5. **Suggested next work order** (for example: "never read" filter, Finished section, the real Fractals Map).

---

## Result (2026-12-08)

All stages done on branch `bookmarks-library-map` (made from `whole-site-v1`; not pushed, merged or deployed; hosted Supabase not changed). Built:
- bookmarks (manual and automatic), the bookmark ribbon, resume on open with "Start from the beginning", and `?from=start`;
- both "Move your bookmark?" questions;
- Finish reading with Undo, and the star;
- card icons, My Library (with a Finished section) and the Fractals Map placeholder with its mount point and guide.

114 tests, lint, type check and build pass. Checked in Chrome with sample data and signed out; signed-in use still needs your test.

**First step:** run `supabase/bookmarks-library-map-all.sql` in the Supabase SQL editor. Full report, setup steps and test script: [docs/reports/2026-12-08-bookmarks-library-map-report.md](../reports/2026-12-08-bookmarks-library-map-report.md).
