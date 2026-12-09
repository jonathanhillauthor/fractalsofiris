# Final report: Real world names, colours and carved icons

Work order: [2026-12-09-world-names-and-icons.md](../instructions/2026-12-09-world-names-and-icons.md). Progress log: [2026-12-09-world-names-and-icons-progress.md](2026-12-09-world-names-and-icons-progress.md).

**Branch:** `world-names-and-icons`, made from `bookmarks-library-map` (not merged into `main`), so it also contains work orders 3 and 4. 5 commits, one per stage. **Nothing pushed, merged or deployed.** The hosted Supabase project was not touched.

**Checks on the last commit:** lint, type check, 134 tests and the production build all pass.

## 1. What changed

**The twelve worlds**
- Iris, Voepoeph, Thoethue, Ngruevm, Zeiilesh, Wrul, Tashade, Chingiide, Beshieth, Thangaz, Zahnod and Shgoyar, in that order, with your colours and web addresses (`/library/iris` … `/library/shgoyar`). They come from the database, so they show once you've run the SQL file (step 1 below).

**Your planet icons, everywhere a world symbol appears**
- The 48 PNGs are in `public/worlds/`. One list, `lib/worlds/symbols.ts`, says which files belong to which symbol. One component, `components/world/WorldSymbol.tsx`, draws every symbol on the site and in admin.
- Small icons (64 px tall or less) use your **bold** files, and larger ones the **detailed** files. On sharp phone screens the browser picks the 2× file automatically. They always keep the oval 10:13 shape, never stretched or cropped.
- Where they appear:
  - World bar along the top of the library (44 px).
  - World page header (96 px).
  - New storyline page header (72 px, with the world's name above the storyline title).
  - Story page header (72 px, in the frame).
  - Story and storyline cards, Home's excerpts and My Library (48 px, in the frame).
  - Admin: worlds (56 px), storylines (40 px), stories list (32 px).
- The old simple icons (star, leaf, …) still work. Until the SQL is run your site shows them exactly as before.

**The card frame**
- The badge in the middle of the top edge is now the oval icon itself, with no circle behind it. The frame's lines are visibly broken around it.
- The frame's outer line uses **exactly** your colour, so it matches the icon's ring.
- In light mode, the pale colours (Tashade, Chingiide, Beshieth, Thangaz, Zahnod, Shgoyar, and Zeiilesh's gold) get a thin darker outline so the frame is still visible on the light background. In dark mode, the deep colours (Iris, Voepoeph, Thoethue) get a thin lighter one. Your colours themselves are unchanged.

**Readable colours**
- Small things drawn **in** a world colour (bookmark ribbon, star, progress bar) are automatically made a little darker (light mode) or lighter (dark mode) when the colour is too pale or too deep to read. For example, Chingiide's yellow ribbon becomes olive on white.
- Text **on** a world colour is now black or white by real contrast. The old rule would have put white text on Ngruevm orange and Wrul green, which is hard to read; now every world gets at least 4.8:1, above the usual 4.5:1 guideline.

**Admin symbol picker**
- On **Admin → Worlds**, the Symbol field now shows a large preview of the chosen symbol and a **Change symbol** panel with a picture of every option, planet icons first, then the simple icons. It works with the keyboard (arrow keys).

**Old links keep working**
- `/library/world-1` now goes to `/library/iris`, `/library/world-1/storyline-1` to `/library/iris/storyline-1`, and so on for all twelve. These are permanent redirects, which also tell search engines about the move.

**Database**
- A new migration plus the paste-in file `supabase/world-names-and-icons.sql`. It renames the worlds by their **order**, not by their current names, so it works even if you've edited a name in admin. Only the name, address, colour and symbol change; descriptions, storylines and stories stay as they are.
- A new empty database (for example a future test copy) gets the real worlds straight away.

## 2. Decisions made

- [0026](../models/0026-planet-icons-and-world-symbol.md): Planet icons as world symbols, through one registry and one component. Plain `<img>` with srcset (the files are already the right sizes); bold files up to 64 px.
- [0027](../models/0027-real-world-names-in-the-database.md): Real world names in the database. Matched by order; the original seed now has the real worlds and only fills an empty table. This also stops the old whole-site SQL file from adding 12 "World N" worlds if it were ever run again.
- [0028](../models/0028-world-frame-colours-and-redirects.md): World frames with planet icons, contrast-aware world colours (limits worked out from the theme's real background colours), the picker, and redirects in `next.config.ts`.

Smaller choices, recorded in the progress log:
- The icon copies in `docs/instructions/planet-icons/` were already committed before this run. I left them: git stores identical files only once, so the copy in `public/worlds/` adds no size.
- The Fractals Map placeholder draws no symbols, so its sample planets are unchanged.
- Icons load lazily, so long lists only fetch the icons you scroll to.

## 3. Problems and what wasn't checked

- **I can't see your hosted database.** So I can't tell whether any world there was renamed away from "World N". The SQL renames by order anyway, and leaves a notice naming any world that had a different name. The SQL was tested on a copy built to look like yours, including a renamed world, an address clash, and a storyline and story in World 1.
- **Admin pages and signed-in views weren't opened**, because I have no sign-in. The picker was checked on the development preview page, and everything else through the type checker and tests.
- **The real names can only be seen after step 1.** The layout was checked with your current data (old icons) and on the preview page with the planet icons.
- **Order matters:** run the SQL **before** this goes live (step 4 explains why). The library isn't on your live site yet (`main` has only work order 1), so today this only affects the branch preview sites.
- One bug was caught by the new tests during the run and fixed: a name clash inside the SQL.

## 4. Setup steps for you, in order

### Step 1: Rename the worlds in your database

1. Open <https://supabase.com/dashboard>, choose your Fractals of Iris project, and click **SQL Editor** in the left menu.
2. Click **+ New query**.
3. On your computer, open `supabase\world-names-and-icons.sql` from the project folder in VS Code. Select everything (Ctrl+A), copy (Ctrl+C), paste into the SQL editor (Ctrl+V), and click **Run**.
4. You should see "Success. No rows returned". It's safe to run again; a second run changes nothing. If it says "Run supabase/whole-site-v1-all.sql first", run that file the same way, then this one.
5. To see the result, click **+ New query** again, paste this line and click **Run**:
   ```sql
   select position, name, slug, color, symbol from public.worlds order by position;
   ```
   You should see Iris to Shgoyar with their colours and `planet-…` symbols.

Nothing on your live site changes: the library isn't published there yet (`main` only has the fan accounts). The preview sites Vercel made for the `whole-site-v1` and `bookmarks-library-map` branches use the same database. They'll show the real names straight away, with a sparkle in place of each icon, because their code predates the icons.

Separately, if you haven't yet run `supabase\bookmarks-library-map-all.sql` from work order 4, run it too, in the same way. The two files don't depend on each other.

### Step 2: Look at it on your computer

In PowerShell:

```powershell
cd C:\Users\batjo\dev\fractalsofiris
git switch world-names-and-icons
npm install
npm run dev
```

Then open <http://localhost:3000>. (If it says another server is already running, use the address it gives, probably <http://localhost:3200>.)

Pages to open:
- **<http://localhost:3000/library>**: the world bar with all twelve icons. Click **Iris**: the large icon in the header, and the storyline cards with the oval in the frame.
- A **storyline page** and a **story**: the icon in the header and in the story's frame.
- **<http://localhost:3000/library/world-1>**: should land on `/library/iris`.
- **<http://localhost:3000/dev/preview>** (only works on your computer): all twelve frames side by side, the icon at eight sizes, and the admin picker. Switch light/dark with the screen icon in the header to compare.
- **<http://localhost:3000/admin/worlds>** (signed in as you): the icons in each world's heading. Open **Change symbol** to see the picker. If you change a symbol, click **Save world**.
- Try a narrow window or your phone too.

Press **Ctrl+C** in PowerShell to stop the site.

### Step 3: Review on GitHub

```powershell
git push -u origin world-names-and-icons
```

Then open <https://github.com/jonathanhillauthor/fractalsofiris>, click **Compare & pull request**, and read through. Pushing doesn't change the live site. Vercel builds a **preview** site for the branch; its link appears on the pull request.

This branch also contains work orders 3 and 4 (they weren't merged yet), so merging it publishes all three.

### Step 4: Publish (only after step 1)

**Do step 1 first.** This branch redirects `/library/world-1` to `/library/iris`. If it went live before the database had a world called `iris`, every world link would end on "not found" until you ran the SQL. The same applies to this branch's Vercel preview site.

When you're happy, click **Merge pull request** on GitHub. Merging to `main` deploys to your live site automatically.

### Step 5: Tidy up (after you've confirmed it all works)

Tell me it's done and I'll delete the work order, its kickoff file and the `docs\instructions\planet-icons` folder. The icons live on in `public\worlds`.

## 5. "Done when" checklist

- [x] **All 12 worlds show their real names and colours everywhere, in order Iris to Shgoyar.** Done in code, migration, seed and paste-in SQL (tested). On your live data this takes effect when you run step 1.
- [x] **Every world symbol on the site and in admin is the new planet icon, through one component, bold files at small sizes and detailed files at large sizes.** All symbols go through `WorldSymbol`. Checked in the browser: `-64`/`-128` files up to 64 px and `-256`/`-512` above. Planet icons appear once the SQL sets the `planet-*` symbols.
- [x] **`WorldFrame` badge shows the oval icon cleanly.** Checked at 360 and 1280 px, light and dark, for all twelve colours.
- [x] **Old `world-N` links redirect.** 308 redirects for all twelve, storyline and query kept (checked on the dev server and unit-tested).
- [x] **Paste-in SQL file works on the current database and can be run twice.** Tested on a copy shaped like your database: twice, with no changes on the second run.
- [x] **Lint, types, tests and build pass on the branch. Nothing pushed or deployed.**

## 6. Suggested next steps

- After publishing, open the live library on your phone and check the colours feel right next to each other. Any colour can be changed in **Admin → Worlds**, and the outline and readability adjustments follow automatically.
- Favicons and social-sharing images with the planet icons were out of scope and could be a small future work order.
