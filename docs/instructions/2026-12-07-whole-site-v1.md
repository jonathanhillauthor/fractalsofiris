# Work order 3: Whole site, version 1 (unattended run)

**Date:** 2026-12-07
**Follows:** 2026-12-05-fan-accounts.md (work order 1, built and working)
**Replaces:** 2026-12-05-site-shell-material3.md (work order 2, never run). Everything still useful from it is folded in below.

## How this run works (read first)

You are running unattended for several hours. The author (Jonathan) is teaching and **cannot answer anything until the run ends**. So:

1. **Never stop to ask a question or wait for approval.** When something is unclear, pick the option that best fits this order, write it down as a decision (see "Decisions" below), and keep going.
2. **Work in the stages below, in order.** At the end of each stage run `npm run lint`, `npx tsc --noEmit`, the tests, and `npm run build`. Fix what fails, then commit with a message like `stage 4: library and reader`. The branch must build after every commit, so if the run stops early, everything before that point still works.
3. **Don't get stuck.** If a problem blocks one feature for more than about 30 minutes of effort, leave that feature as a clear "coming soon" stub that still builds, log it under "Problems" in the progress log, and move on to the next stage. Come back at the end if time allows.
4. **Keep a progress log** at `docs/reports/2026-12-07-whole-site-v1-progress.md`. After each stage, add the time, what was done, what was skipped and why. Jonathan may open this file during the run.
5. **Finish with the final report** (Stage 11), even if earlier stages were incomplete.

### Hard limits (do not cross these, even if it seems helpful)

- Work on a new git branch `whole-site-v1`. **Do not push, do not merge into main, do not deploy.** Vercel deploys from pushes, and Jonathan will review first.
- **Do not change the hosted Supabase project** (no `supabase db push`, no SQL against the hosted database, no dashboard changes). Write migrations as files only. If Docker and the Supabase CLI are installed, you may use a *local* Supabase (`supabase start`) to test them; if not, skip that and note it.
- Never commit secrets. Don't edit `.env.local` values; add any new keys, with empty values and a comment, to `.env.example`.
- Don't change the existing auth behaviour from work order 1 (signup, magic link, login, forgot password, sign out, profile edit, avatar upload). Additions such as a role or a preference column are fine, made with **additive** migrations only (no dropping or renaming existing tables or columns).
- Don't install global software or change anything outside the repository. Adding npm packages is fine; prefer well-maintained ones and say why in the decision log.
- Jonathan is on Windows with PowerShell. Any command you give him in the report must be in PowerShell form.

### Decisions

Record every real choice you make (library picks, data model, anything this order leaves open) in the docs decisions folder, next to `0001` to `0008`, in the same format, starting at `0009`. Keep each one short: the choice, the options considered, why. Group small choices into one file per stage if that's tidier.

## Background

- Stack: Next.js App Router, TypeScript, Tailwind (no `src` folder), Supabase (auth, Postgres, storage), Vercel free tier.
- Read decisions `0001` to `0008`, work order 1 and the git log before starting, so you know what already exists. Work order 1 is mostly finished: if any item on its checklist is missing or broken, finish or fix it in Stage 0 and log what you did. Work order 2 was never run, but if you find any part of it in the code, keep it and build on it.
- Fractals of Iris is a fiction company. Readers browse 12 worlds, each with storylines, each with stories, and read the stories on the site.

## Spec

### Look and feel

- **Material 3, done as Tailwind plus M3 tokens.** This is decided; don't research alternatives. Generate light and dark schemes with `@material/material-color-utilities`, expose the M3 colour roles (primary, on-primary, secondary, surface, surface-container levels, outline, error, etc.) as CSS variables, map them into Tailwind, and build our own small components. Write this up as decision 0009.
- **Palette.** Dark purple, dark green and dark grey, with white where needed. Use these source colours, kept in one theme file so they're easy to change later:
  - Primary (dark purple): `#4B2E83`
  - Secondary (dark green): `#1F5C45`
  - Neutral (dark grey): `#2F2F36`
- **Light and dark mode.** Follow the system setting by default, toggle in the header, remember the choice, no flash of the wrong theme on load.
- **Type.** M3 type scale with `next/font`. Pick one comfortable font for long reading (a serif is a good fit for fiction) and one for interface text.
- M3 shape (corner radius) and elevation tokens. No hard-coded colours in components.
- **Logo:** a placeholder spot at the top left of the header (a simple square or circle mark with "Logo" alt text), easy to swap for a real image file later.
- Usable from 360px wide up. Keyboard usable with visible focus and correct ARIA.

### Worlds (placeholders)

Seed 12 worlds. Names, colours and symbols are placeholders that Jonathan will edit later from the admin page, so they must live in the database, not in code. Use these so they stay consistent everywhere:

| # | Name | Colour | Symbol (use a matching icon, e.g. from lucide-react) |
|---|------|--------|------------------|
| 1 | World 1 | `#7E57C2` | Star |
| 2 | World 2 | `#2E9E6B` | Leaf |
| 3 | World 3 | `#C0504D` | Flame |
| 4 | World 4 | `#2B7BB9` | Waves |
| 5 | World 5 | `#D4A017` | Sun |
| 6 | World 6 | `#5C6BC0` | Moon |
| 7 | World 7 | `#8D6E63` | Mountain |
| 8 | World 8 | `#00897B` | Gem |
| 9 | World 9 | `#AD1457` | Feather |
| 10 | World 10 | `#6D8B2F` | Sprout |
| 11 | World 11 | `#E07A2F` | Key |
| 12 | World 12 | `#546E7A` | Eye |

Store the symbol as an icon name from a fixed list, so the admin page can offer a dropdown.

**World frame.** Storyline and story cards use a "fancy" border in their world's colour, with the world's symbol set into the middle of the top edge (a small round badge breaking the border line). Build it as one reusable component (`components/world/WorldFrame.tsx`) so the look can be redesigned later in one place. A double line with small corner ornaments is enough for now. The border must stay visible in both light and dark mode.

### Site shell

- Top bar: logo spot and "Fractals of Iris" at the left; nav links **Home**, **Story Library**, **Subscribe**; on the right a **Subscribe** button (or "Join free" when signed out), theme toggle, notification bell (signed in only), and "Sign in" or the user's avatar menu (Account, Admin if admin, Sign out). Read the session on the server so the header is right on first load.
- Mobile: nav collapses into a drawer.
- Footer: copyright line only. No About, Contact, Privacy or Terms pages for now.

### Home (`/`)

- Company name near the top, with a short placeholder tagline.
- **Featured excerpts:** zero, one or several, chosen by the author in the admin page. Each shows the excerpt text, the story title and world frame, and links to the full story. If there's one, show one. If there are none, hide the section.
- **What we do:** a placeholder paragraph about Fractals of Iris (write 2 or 3 friendly sentences and mark it as placeholder in code). Keep the text in one content file so it's easy to change.
- **Latest story:** the most recently published story, as a card. Locked styling if the visitor can't read it.
- A "Join free" call to action for signed-out visitors.

### Access levels

- Every story has one access level, set when it's published. For now there are two:
  - **Everyone:** anyone, including visitors with no account.
  - **Free account:** anyone who is signed in.
- Build it so more levels (such as a paid tier) can be added later without rewriting: an `access_levels` table with a key, a display name and a rank, and a function that answers "can this user read this story". A signed-in user counts as the free level for now.
- Enforce access on the server **and** in the database (RLS). Keep story text in its own table (e.g. `story_bodies`) whose RLS only returns the text to users allowed to read it, so locked text never reaches the browser.
- **Locked stories** still appear in lists, greyed out, with a lock icon and a short message such as "Sign in with a free account to read this story", linking to sign in and sign up. Opening a locked story shows the title, summary and that message, never the text.

### Story Library

- Routes: `/library`, `/library/[world]`, `/library/[world]/[storyline]`, and the reader at `/stories/[slug]`.
- A bar along the top of the library shows all 12 worlds with their colour and symbol. Worlds with no published stories yet are shown dimmed and not clickable ("coming soon"). Clicking a world shows its storylines; clicking a storyline shows its stories in order.
- **A storyline only appears to readers once it has at least one published story.** Admins see everything.
- **Default:** while exactly one storyline has published stories, `/library` goes straight to that storyline's story list, so readers "click Stories and land on the stories".
- Seed one storyline: **Storyline 1**, in **World 1**, with no stories. Jonathan will add, rename and remove storylines from the admin page.
- Each story card shows the **title**, a **brief summary**, and the **page count**.

### Page count

- Page count = word count / 250, rounded up, minimum 1. Keep `WORDS_PER_PAGE = 250` in one config file. Store the word count and compute pages from it (show "about 12 pages").

### Reader (`/stories/[slug]`)

- Readers read on the site. Comfortable reading layout: reading font, around 65 characters per line, good line height, works in light and dark mode.
- Show title, world frame header, summary and page count, then the text.
- Previous and next story links within the same storyline. A slim reading progress bar is a nice extra if time allows.

### Admin page (`/admin`)

Private to admins. Guard it in middleware, in the layout (server check) and with RLS. Non-admins get a 404.

- **Who is an admin:** add a `role` column to the profiles table from work order 1 (`'reader'` by default, `'admin'` for Jonathan). Jonathan will make himself admin with one SQL line you give him in the report.
- **Stories**
  - List all stories with their status (draft or published), world, storyline and access level.
  - **New story:** choose the storyline, enter title and summary, then add the text by **pasting it**, or by **importing a .docx or .pdf file**. Use `mammoth` for .docx (keep paragraphs, headings, bold, italics; drop images for now and note it) and a maintained PDF text extractor for .pdf (rebuild paragraphs as well as you reasonably can). Sanitize all HTML before saving.
  - **Edit:** after import, the text is editable in a simple rich text editor (Tiptap or similar: paragraphs, headings, bold, italic, scene break). Title, summary and storyline are editable too.
  - **Preview:** see the story exactly as readers will, before publishing.
  - **Publish:** a publish step where Jonathan picks the access level (Everyone or Free account) and ticks whether to notify subscribers. Publishing makes it visible. He can also unpublish (back to draft), change the access level, reorder stories in a storyline, and delete a story (with a confirmation).
- **Storylines:** add a storyline to a world, rename it, reorder, and remove it. Removing a storyline that still has stories asks for confirmation and says how many stories will be deleted.
- **Worlds:** edit each world's name, colour (colour picker plus hex field) and symbol (dropdown).
- **Home excerpts:** add an excerpt (pick a published story, paste the excerpt text), reorder, turn on and off, delete.
- **Polls:** see "Polls" below.
- **Notifications:** list of sent notifications, and a form to send a custom announcement.
- **Feedback inbox:** see "Subscribe" below.
- A small dashboard on `/admin` with counts (accounts, published stories, drafts, unread feedback, open polls).

### Subscribe (`/subscribe`)

- Show the subscription options as cards. Build them from one config list (or table) so more tiers can be added later.
  1. **Free:** create a free account (links to `/signup`) to read free-account stories, vote in polls and get notifications by popup and email. Signed-in users see "You're subscribed" and a link to their notification settings.
  2. **Paid:** marked **Coming soon**. Below it, a button "What would you like to see in the paid version?" opens a short feedback form (message, plus optional email for visitors; signed-in users are attached automatically). Add a hidden honeypot field to block spam bots.
- Feedback is saved to a `feedback` table and read in the admin **Feedback inbox**, where Jonathan can mark items read or archived. No email for feedback.

### Polls

- Admin creates a poll: question, 2 to 6 options, open now or save as draft. Admin can close or delete a poll.
- **Anyone with an account can vote**, once per poll (enforced by a unique constraint and RLS). Visitors without an account can see the poll and the results, with a prompt to sign in to vote.
- Results show as bars with percentages. Show polls on a `/polls` page (linked from the header or home) and the newest open poll on Home.
- Opening a poll can notify subscribers (same tick box as stories).

### Notifications

- **In-app:** a `notifications` table (type: story, poll or announcement; title; short text; link) and a per-user read record. When a signed-in user loads the site and has unread notifications, show a **popup** (M3 dialog) listing them, with links. Closing it marks them seen. The bell in the header shows an unread count and the same list.
- **Email:** when a notification is sent, also email every account that hasn't opted out. Use **Resend** (free plan) through a small `lib/email` wrapper, sending in batches. **If `RESEND_API_KEY` is not set, skip sending, log it on the server, and carry on**; the site must work fully without the key. Every email has a link to turn off email notifications.
- Add an "Email me about new stories and polls" setting (on by default) to `/account`, stored on the profile.
- Keep a simple `email_log` (when, notification, how many sent, any error) so Jonathan can see what went out.
- Add `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY` and `EMAIL_FROM` to `.env.example`.

## Database

Write the migrations in `supabase/migrations/`, one per stage or feature. Also produce **one combined file**, `supabase/whole-site-v1-all.sql`, that Jonathan can paste into the Supabase SQL editor to apply everything at once. It must be safe to run on his existing database from work order 1.

Tables to expect (adjust if you find a better shape, and record it): `worlds`, `storylines`, `stories`, `story_bodies`, `access_levels`, `home_excerpts`, `polls`, `poll_options`, `poll_votes`, `notifications`, `notification_reads`, `email_log`, `feedback`, plus `role` and email preference columns on the existing profiles table. RLS on every table. Seed the 12 worlds, Storyline 1 in World 1, and the two access levels.

Regenerate or hand-write the TypeScript database types to match.

## Stages

Do these in order. Lint, typecheck, test, build and commit at the end of each one, and update the progress log.

0. **Prepare.** Read the repo, decisions, work order 1 and the git log. Check the tree is clean (commit or stash nothing of Jonathan's; if there are uncommitted changes, leave them and note it). Create branch `whole-site-v1`. Start the progress log. Add `vitest` if there is no test runner yet.
1. **Theme and components.** Decision 0009, theme tokens, light/dark with no flash, fonts, and the components: button (filled, tonal, outlined, text), text field, select, checkbox, card, dialog, top app bar, nav drawer, snackbar/toast, avatar, menu, badge, theme toggle. Put them in `components/ui/`.
2. **Shell and account pages.** Root layout, header, footer, logo spot, mobile drawer. Move `/signup`, `/login`, `/forgot-password` and `/account` onto the new components without changing their logic.
3. **Database.** Migrations, RLS, seeds, the combined SQL file, types, and a small data access layer in `lib/`. Unit tests for the access check and page count.
4. **Library and reader.** World bar, world and storyline pages, the default storyline behaviour, `WorldFrame`, story cards, locked styling, the reader.
5. **Admin, part 1.** Admin guard, dashboard, worlds, storylines, stories (paste, .docx and .pdf import, editor, preview, publish with access level, unpublish, reorder, delete). Unit tests for import cleanup and sanitizing.
6. **Home.** Excerpts (plus their admin section), what we do, latest story, call to action.
7. **Subscribe and feedback.** Tier cards, feedback form, admin inbox.
8. **Polls.** Admin side, `/polls`, voting, results, newest open poll on Home.
9. **Notifications.** Table, popup on load, bell, mark seen, admin announcement form, Resend email with the no-key fallback, account setting, unsubscribe link, email log.
10. **Polish.** Check every page at 360px and desktop in both themes, keyboard use, no hard-coded colours, empty states (no stories, no polls, no excerpts) look intentional, loading and error states exist. If you can, run a Lighthouse accessibility check on `/` and `/login` and aim for 90+.
11. **Final report.** See below. Always do this stage.

## Done when

- [ ] Decisions written for every real choice, starting at 0009
- [ ] Light and dark themes work, follow the system, toggle persists, no flash
- [ ] Every page uses the shell and shared components
- [ ] Work order 1's account features still work as before
- [ ] Library, worlds, storylines and reader work, with locked stories greyed and their text never sent to people without access
- [ ] Admin can create, import, edit, preview, publish (with access level), unpublish and delete stories, and add, rename and remove storylines
- [ ] Home shows excerpts, what we do, latest story
- [ ] Subscribe page with feedback saved to the admin inbox
- [ ] Polls work for account holders and are visible to visitors
- [ ] Notifications popup and bell work; email sends when a key is set and is skipped cleanly when not
- [ ] `npm run lint`, `npx tsc --noEmit`, tests and `npm run build` pass on the last commit
- [ ] Final report written

## Final report

Write `docs/reports/2026-12-07-whole-site-v1-report.md` and add a short summary with a link to it at the bottom of this work order. Write it for Jonathan, who is not a programmer, in plain language:

1. **What works:** a short list by page.
2. **What's not done or not tested:** anything stubbed, skipped or only partly working, and why. Say clearly whether migrations were tested on a local Supabase or not tested at all.
3. **Setup steps for Jonathan, in order,** with exact PowerShell commands and exact places to click:
   - Apply the database changes: paste `supabase/whole-site-v1-all.sql` into the Supabase SQL editor and run it.
   - Make himself admin: the exact one-line SQL with a placeholder for his email.
   - Emails: create a free Resend account, get an API key, and set `RESEND_API_KEY`, `EMAIL_FROM` and `NEXT_PUBLIC_SITE_URL` in `.env.local` and in Vercel's environment variables. Explain plainly that until he verifies a domain in Resend, emails can only go to his own address, and roughly what the free plan's daily and monthly limits are (check the current numbers on Resend's pricing page).
   - How to run the site locally and try it (`npm install`, `npm run dev`, which pages to click through, a short test script: create a story, import a .docx, preview, publish as "Free account", sign out to see it locked, make a poll, vote, see the popup).
   - How to review and merge the branch, and that merging to main will deploy on Vercel.
4. **Decisions made:** one line each, linking to the decision files.
5. **Suggested next work order:** what to tackle next.

---

## Result (2026-12-07)

All 11 stages are done on branch `whole-site-v1` (not pushed, merged or deployed; the hosted Supabase project was not changed). Lint, type check, 71 tests and the build pass on the last commit. Before the new pages work, run `supabase/whole-site-v1-all.sql` in the Supabase SQL editor and make yourself admin. The migrations were tested in PGlite, not on a local Supabase. Nothing was tried signed in or with real data, and no real email was sent. Full report with setup steps and a test script: [docs/reports/2026-12-07-whole-site-v1-report.md](../reports/2026-12-07-whole-site-v1-report.md).
