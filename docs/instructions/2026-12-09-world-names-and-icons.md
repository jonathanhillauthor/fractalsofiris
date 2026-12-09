# Work order 5: Real world names, colours and carved icons

**Date:** 2026-12-09
**Follows:** work order 3 (whole-site-v1) and work order 4 (bookmarks-library-map, which may or may not have been run yet)

## How this run works (read first)

Same rules as work orders 3 and 4. You may be running unattended, so:

1. **Never stop to ask a question.** When something is unclear, pick the option that best fits this order, record it as a decision, and keep going.
2. **Work in the stages below, in order.** At the end of each stage run `npm run lint`, `npx tsc --noEmit`, the tests and `npm run build`. Fix what fails, then commit (`stage 1: world icon assets`, etc.). The branch must build after every commit.
3. **Don't get stuck.** If one part is blocked for more than about 30 minutes of effort, leave a clear stub that builds, log it under "Problems", move on.
4. **Progress log** at `docs/reports/2026-12-09-world-names-and-icons-progress.md`, updated after each stage.
5. **Always finish with the final report** (last stage).

### Hard limits

- Work on a new branch `world-names-and-icons`. Make it from the newest work branch: `bookmarks-library-map` if that branch exists and isn't merged into `main`, otherwise `main` if work order 3 was merged, otherwise `whole-site-v1`. Say in the log which one you used. **Do not push, merge or deploy.**
- **Do not change the hosted Supabase project.** Migrations as files only; a *local* Supabase is fine if Docker and the CLI are installed.
- Never commit secrets.
- Additive schema changes only (no dropping or renaming tables or columns). Updating the 12 world **rows** is expected and fine.
- Don't change auth, reading, bookmark or admin behaviour beyond what this order says.
- Jonathan is on Windows with PowerShell. Any command for him must be in PowerShell form.

### Decisions

Record every real choice in the decisions folder, continuing from the last number used. Short: the choice, the options, why.

## What Jonathan asked for

Replace the placeholder worlds ("World 1" to "World 12") with their real names, in this order, and use his new carved planet icons as the world symbols **everywhere a world symbol appears**. The colours are the ones he chose for the story frames; the outer ring of each icon is exactly that colour, so the frame colour and the icon must match.

| # | Name | Slug | Colour | Icon key |
|---|---|---|---|---|
| 1 | Iris | `iris` | `#1E4FD8` | `planet-iris` |
| 2 | Voepoeph | `voepoeph` | `#7B2FBF` | `planet-voepoeph` |
| 3 | Thoethue | `thoethue` | `#C62839` | `planet-thoethue` |
| 4 | Ngruevm | `ngruevm` | `#D2600F` | `planet-ngruevm` |
| 5 | Zeiilesh | `zeiilesh` | `#B8930A` | `planet-zeiilesh` |
| 6 | Wrul | `wrul` | `#1F8A4C` | `planet-wrul` |
| 7 | Tashade | `tashade` | `#8BE0A4` | `planet-tashade` |
| 8 | Chingiide | `chingiide` | `#FFE36B` | `planet-chingiide` |
| 9 | Beshieth | `beshieth` | `#FFB570` | `planet-beshieth` |
| 10 | Thangaz | `thangaz` | `#FF8A8A` | `planet-thangaz` |
| 11 | Zahnod | `zahnod` | `#C9A0FF` | `planet-zahnod` |
| 12 | Shgoyar | `shgoyar` | `#7CC4FF` | `planet-shgoyar` |

Spell the names exactly as above (capital first letter only). Match rows by their current position/order (World 1 → Iris, ..., World 12 → Shgoyar), not by name, in case Jonathan has already edited a name in admin. If a world's name in the database is no longer "World N", still apply the new name and note it in the log.

## The icon files

They are in `docs/instructions/planet-icons/` (put there before this run). For each world there are four PNGs with transparent backgrounds, portrait ovals with a 520:676 (10:13) aspect ratio:

- `<slug>-64.png` and `<slug>-128.png`: a **bold** version made for small sizes (thicker strokes, no crack detail). Use for anything shown at about 64 CSS px tall or smaller.
- `<slug>-256.png` and `<slug>-512.png`: the **detailed** version with granite texture and glow. Use for larger displays.

Pixel sizes: width 64/128/256/512, height 83/166/333/666.

## Spec

### 1. Assets

- Copy the PNGs to `public/worlds/` (keep the file names). Don't commit them twice: leave the copies in `docs/instructions/planet-icons/` out of git if `docs/instructions` is ignored, otherwise it's fine either way; record what you did.
- Do not use the SVG versions (they're 200-300 KB each).

### 2. Symbol model

- The world symbol is currently an icon name from a fixed list (lucide icons), offered in an admin dropdown. Extend that list with the 12 `planet-*` keys above. Keep the lucide options so nothing breaks, but show the planet icons first in the dropdown, with a small preview image beside each option.
- One registry file (e.g. `lib/worlds/symbols.ts`) maps each key to either a lucide icon or the planet image set (`{ small: '/worlds/iris-128.png', smallest: '/worlds/iris-64.png', large: '/worlds/iris-256.png', largest: '/worlds/iris-512.png' }`).
- One component renders any symbol: the existing symbol component if there is one, otherwise create `components/world/WorldSymbol.tsx`. Props: the symbol key, a display height in CSS px, and the world name for alt text. For planet keys it renders an image (`next/image` or `<img>` with `srcset`) and picks the file by size: height ≤ 64 → 64/128 files (bold); bigger → 256/512 files (detailed). Always keep the 10:13 portrait ratio, never stretch or crop to a circle. Use `alt="{World name} symbol"`, or `alt=""` when the world name is shown right next to it.
- Every place that shows a world symbol must go through this one component. Search the code for every use of the old icon names and the old symbol rendering, and replace them all.

### 3. Places the symbol appears (check each one)

- The world bar along the top of the library (all 12 worlds, dimmed "coming soon" ones included).
- World pages, storyline pages and story pages (headers).
- `WorldFrame`: the badge set into the middle of the top edge of storyline and story cards. It was a small round badge; it must now hold the portrait oval icon. Remove any round background/border behind it (the icon has its own coloured ring), and keep the border line visibly broken behind the icon. Make the badge tall enough that the symbol is easy to see, about 40-56 px on cards.
- Story cards, featured excerpts on Home, My Library and the Fractals Map placeholder if they show world symbols. Bookmark markers in the reader stay as they are (bookmark ribbon in the world colour), only the colour changes with the data.
- Admin: worlds list and world edit form (preview of the chosen symbol), and anywhere admin lists stories by world.
- Favicons or social images are out of scope.

### 4. Database

- One new migration that updates the 12 world rows: name, slug (if the table has one), colour and symbol key, matched by order as described above. Only touch those columns.
- Update the seed data the same way, so a fresh database gets the real worlds.
- Also write `supabase/world-names-and-icons.sql`, safe to paste into the Supabase SQL editor on his current hosted database, and safe to run twice.
- If the symbol column has a check constraint or enum limited to the old icon names, extend it additively so the `planet-*` keys are allowed.
- Update TypeScript types if they change.

### 5. Old links

- If world URLs use slugs like `world-1`, the slugs change to the ones above. Add permanent redirects from `/library/world-N...` to the new slug (for N = 1..12, keeping any storyline path after it). Do this in `next.config` redirects or middleware, whichever fits the project, and record it.
- Search the code, tests and docs for hard-coded "World 1" … "World 12" or `world-1` … `world-12` and update them (tests may use the new names).

### 6. Colours and contrast

- The frame colours change to the ones above. Several are pale (Tashade, Chingiide, Beshieth, Thangaz, Zahnod, Shgoyar). Check that any text or icon drawn **on** a world colour (chips, buttons, selected states in the world bar) stays readable in both light and dark mode; pick black or white text by contrast instead of assuming white. Borders drawn in a pale world colour on the light theme must still be visible: if one isn't, add a subtle darker outline in `WorldFrame` rather than changing the colour. Record what you did.

## Stages

1. **Assets and symbol registry.** Copy the PNGs, add the registry and `WorldSymbol`, unit test the size choice (≤ 64 → bold files, bigger → detailed files) and that every `planet-*` key resolves to existing files in `public/worlds/`.
2. **Database.** Migration, seed, paste-in SQL file, types.
3. **Use it everywhere.** Replace every symbol rendering (section 3), update `WorldFrame`, admin dropdown with previews, redirects, hard-coded names.
4. **Contrast and polish.** Check the world bar, cards, story page, admin at 360px and desktop, light and dark. Make sure the icons are sharp (correct file chosen) and not stretched.
5. **Final report** at `docs/reports/2026-12-09-world-names-and-icons-report.md`: what changed, decisions, problems, and **setup steps for Jonathan in plain language**, starting with pasting `supabase/world-names-and-icons.sql` into the Supabase SQL editor. Include how to look at it locally (`npm run dev`, which pages to open).

## Done when

- [ ] All 12 worlds show their real names and colours everywhere, in order Iris to Shgoyar.
- [ ] Every world symbol on the site and in admin is the new planet icon, through one component, bold files at small sizes and detailed files at large sizes.
- [ ] `WorldFrame` badge shows the oval icon cleanly.
- [ ] Old `world-N` links redirect.
- [ ] Paste-in SQL file works on the current database and can be run twice.
- [ ] Lint, types, tests and build pass on the branch. Nothing pushed or deployed.
