# Final report: Bookmarks, My Library, Finished stories and Fractals Map

**Work order:** [2026-12-08-bookmarks-library-map.md](../instructions/2026-12-08-bookmarks-library-map.md)
**Branch:** `bookmarks-library-map`, made from `whole-site-v1` (work order 3 isn't merged into `main` yet). It has 8 commits, one per stage plus one polish fix. **Not pushed, not merged, not deployed.** The hosted Supabase project was **not changed**.
**Detailed log:** [progress log](2026-12-08-bookmarks-library-map-progress.md)

All stages are done. After every stage, lint, the type check, the tests (114 passing, up from 71) and a production build all passed, then I committed. No new packages were added and no new settings (environment variables) are needed.

**The most important thing to know:** bookmarks, stars and My Library need one new table in your database. Until you do setup step 1, the site works exactly as before for everyone: the new buttons simply don't appear, and My Library tells signed-in readers it isn't set up yet.

---

## 1. What works, page by page

**For signed-in readers**

- **`/stories/…`, the reader:**
  - **A slim toolbar** sticks under the header while you read. It has the story title, a **star** (save to My Library), the **bookmark button**, and a **⋮ menu** with "Go to bookmark" and "Remove bookmark" (with Undo).
    - Tapping the bookmark button saves your place ("Bookmark saved"). Tapping it again somewhere else moves it ("Bookmark moved").
  - **Your bookmark is shown in the text:** a small bookmark ribbon in the world's colour beside the paragraph. It's in the margin on computers, and at the start of the paragraph on phones.
  - **Where you left off is saved automatically** as you read (every ~10 seconds of scrolling), when you switch tabs, when you close the tab, and when you go to another page.
  - **Opening a story takes you back to your place:** your bookmark if you have one, otherwise where you left off. A note in the toolbar says "Resumed from your bookmark" (or "Resumed where you left off") with **Start from the beginning**. It disappears after 8 seconds or when you scroll.
    - A plain click on a story card, or a shared link, jumps to your place.
    - Adding `?from=start` to the address opens at the top.
    - Finished stories open at the top.
  - **"Move your bookmark to where you left off?"** If you read a good way past your bookmark (at least 5 paragraphs and 300 words) and then click a link to another page, the site asks: **Move bookmark**, **Keep old bookmark**, or **Cancel** (stay).
    - If you closed the tab instead, or used the browser's Back button, it asks the next time you open the story.
    - It asks at most once per visit.
  - **Finish reading** at the end of every story. It marks the story finished, clears its bookmarks and shows "Marked as finished" with **Undo**. Then it offers **Up next: …** if the storyline has another story.
    - A finished story shows **Finished ✓** and **Mark as not finished**.
- **Story cards** (Story Library, storyline pages, Home's latest story, My Library):
  - A corner shows a **bookmark** if you've bookmarked the story, a **check** if you've finished it, and the **star** button (filled when saved). Pressing the star doesn't open the story.
  - Stories you're part-way through get a slim progress bar.
- **`/my-library`, My Library** (in the header, the phone menu and your avatar menu):
  - **Continue reading:** stories you're part-way through, most recent first, each with "About 40% read". Clicking one takes you straight to your place.
  - **Saved stories:** the stories you've starred, newest first. Un-starring one removes it at once, with Undo.
  - **Finished (N):** a folded-away list of finished stories (optional in the order; built).
  - Each section has a friendly message when it's empty, with a button to the Story Library.
  - Stories that become locked or unpublished are left out.

**For everyone (signed out)**

- Nothing personal shows: no stars, bookmarks, checks, toolbar or Finish button, and nothing is saved.
- At the end of a story they can read, visitors see "Sign in to keep track of the stories you finish".
- **`/my-library`** shows "Sign in to save and bookmark stories", a short explanation, and **Sign in** / **Create a free account** buttons.
- **`/map`, Fractals Map** (in the header, the phone menu, and a card on Home):
  - A dark night-sky panel with faint placeholder orbits and "Coming soon".
  - A switched-off **Time** slider with placeholder labels.
  - The real orbital map plugs in later without changing the page. See [the guide](../fractals-map-integration.md).

**Header:** with five links, the header now uses the menu button (slide-out drawer) below 1024px wide instead of below 768px. At 768px the links were wrapping.

## 2. What's not done or not tested

- **The migration was tested in PGlite, not a local Supabase,** and not on your real database. A local Supabase needs Docker, which isn't on this computer.
  - PGlite is a real PostgreSQL database inside the tests (as in work order 3, decision 0013).
  - 9 new database tests check:
    - visitors can't read or write progress;
    - each reader sees only their own rows (even you, as admin, can't see fans' reading);
    - drafts are refused;
    - saving a position keeps the star and bookmark;
    - bad positions are rejected;
    - rows go when a story is deleted;
    - the combined SQL file runs safely twice, and refuses to run before work order 3's file.
- **Nothing was tried while signed in.** I couldn't sign in unattended, and the new table isn't on your database yet.
  - Instead I built a development-only page, **`/dev/reader`**, with made-up bookmark data. There I checked in Chrome:
    - the jump to the bookmark, the banner and the ribbon;
    - both "Move your bookmark?" questions;
    - `?from=start`, and finished stories;
    - keyboard use, and phone and desktop in light and dark mode;
    - what the browser sends for automatic saves.
  - Saving itself answered "not signed in" there, as expected.
  - On your real site, signed out, I checked that `/`, `/library` and your story show nothing new and send nothing.
  - **Please do the test script in setup step 3.**
- **Closing the tab:** browsers in automated tests don't really close or hide tabs. So I checked this by firing the same event the browser fires when a tab closes: the right position was sent, marked "ask next time". A real tab close is in your test script.
- **The Back button** can't show the question immediately (the browser doesn't allow stopping it safely), so after Back you're asked the next time you open the story (decision 0022).
- **After signing in from My Library you don't come back to it.** The sign-in pages don't support "return to this page", and this order didn't allow changing sign-in.
- **The automated accessibility check** (Lighthouse, 100 on `/map`, `/my-library` and `/dev/reader`) ran in light mode. Dark mode was checked by eye.
- **Placeholders to replace:** the map's description and slider labels in `content/map.ts`, and the four made-up planets in `lib/map/sample-planets.ts`.
- **Optional bits not done:** a keyboard shortcut for bookmarking (it could clash with screen readers' keys).
- A development server I found already running on port 3200 (left over from the last run) was used for checks and is still running. To stop it: close its window, or restart the computer.

## 3. Setup steps for you, in order

### Step 1: Add the new table to your database

Your database already has work order 3's tables (the live site shows your story), so you only need the new file.

1. Open <https://supabase.com/dashboard>, choose your Fractals of Iris project, and click **SQL Editor** in the left menu.
2. Click **+ New query**.
3. On your computer, open `supabase\bookmarks-library-map-all.sql` from the project folder in VS Code. Select everything (Ctrl+A), copy (Ctrl+C), paste into the SQL editor (Ctrl+V), and click **Run**.
4. You should see "Success. No rows returned". It's safe to run again. If it says "Run supabase/whole-site-v1-all.sql first", run that file the same way, then this one.

### Step 2: Run the site on your computer

In PowerShell:

```powershell
cd C:\Users\batjo\dev\fractalsofiris
git switch bookmarks-library-map
npm install
npm run dev
```

Then open <http://localhost:3000>. (If it says another server is already running, it tells you its address, probably <http://localhost:3200>: use that one instead.)

### Step 3: Test script

Use a story with at least a few pages of text, so you can read "a good distance" (5 paragraphs and 300 words) past a bookmark.

1. **Sign in.**
2. **Open a story** from the Story Library and **scroll** down a little.
3. **Bookmark:** tap the bookmark icon in the bar under the header. You see "Bookmark saved", and a small ribbon appears beside the top paragraph.
4. **Scroll much further** (a couple of screens), then click **Home** in the header. You're asked "Move your bookmark to where you left off?" Try **Cancel** (you stay), then click Home again and choose **Keep old bookmark**.
5. **Open the story again** from the Story Library. It jumps to your bookmark and says "Resumed from your bookmark". Try **Start from the beginning**.
6. **Close the tab mid-story:** scroll well past the bookmark again and close the browser tab. Open the site in a new tab and open the story. Before jumping, it asks "Last time you read further than your bookmark…". Choose **Move bookmark**: it jumps to where you were.
7. **Finish a story:** scroll to the end and tap **Finish reading**. You see "Marked as finished" (try **Undo**, then finish again). Go to the Story Library: the card has a **check mark**.
8. **Star a story:** tap the star on a card. It fills in and says "Saved to My Library".
9. **Open My Library** (header or avatar menu): your stories are under **Continue reading** (with "About N% read") and **Saved stories**. Un-star one under Saved stories: it disappears, and **Undo** brings it back.
10. **Sign out.** Check that the Story Library shows no stars or checks, and that a story shows no bookmark bar. Open **My Library**: it says "Sign in to save and bookmark stories".
11. **Open Fractals Map** from the header: the dark panel says "Coming soon", and the Time slider is greyed out. Also try it on your phone, or with a narrow browser window.

Press **Ctrl+C** in PowerShell to stop the site.

### Step 4: Review and publish

1. **Upload the branch to GitHub** to review it. Pushing doesn't change the live site:
   ```powershell
   git push -u origin bookmarks-library-map
   ```
   Then open <https://github.com/jonathanhillauthor/fractalsofiris>, click **Compare & pull request**, and read through. Vercel builds a **preview** site for the branch; its link appears on the pull request.
2. **This branch also contains all of work order 3** (`whole-site-v1`), because that wasn't merged yet. Merging this one pull request publishes both. If you'd rather publish work order 3 on its own first, merge its pull request first, then this one.
3. **Do step 1 before merging,** so the live site has the new table. (If you don't, nothing breaks: the new features just stay hidden.)
4. **Merging to `main` deploys to your live site automatically.** When you're happy, click **Merge pull request** on GitHub.

## 4. Decisions made

- [0020](../models/0020-reading-progress-data.md): One private `story_progress` row per reader per story. Only the reader can see it (not even the admin). "Never read" = no row, or no position and not finished.
- [0021](../models/0021-bookmarks-in-the-reader.md): Paragraphs are numbered on the server, and bookmarks are found again by their first 60 characters after edits. A reader toolbar holds the bookmark button. Automatic saves are sent the way that still works while a tab closes. Opening jumps to your place with a banner.
- [0022](../models/0022-move-bookmark-questions.md): The "Move your bookmark?" question catches link clicks across the whole site. Back and closing the tab ask on the next open. It asks at most once per visit.
- [0023](../models/0023-finish-save-and-card-icons.md): Finish reading with an exact Undo. One star component for cards and the reader, never nested inside the card's link. Card icons come from one query per page.
- [0024](../models/0024-my-library.md): My Library at `/my-library`, open to everyone. Sign-in links have no "return here" (sign-in doesn't support it). The Finished section is built. The header uses the drawer below 1024px.
- [0025](../models/0025-fractals-map-placeholder.md): The Fractals Map is a placeholder with a fixed mount point and a theme-based night-sky colour. No planet tables yet, because the visualiser isn't designed.

## 5. Suggested next work order

1. **Go live:** do steps 1 to 4, and the still-pending email checks from work order 1.
2. **"Return here after signing in"** (`?next=` on sign-in and sign-up, carefully limited to addresses on this site). Then My Library, polls and locked stories can send people back where they were.
3. **"Stories I've never read" filter** in the Story Library (the data is ready: decision 0020), plus filters for "Saved" and "Finished".
4. **The real Fractals Map:** design the orbital visualiser, then follow [the integration guide](../fractals-map-integration.md). When the planet data is settled, add a `planets` table editable on /admin.
5. **Reading statistics for the admin** (how many readers started or finished each story, never who), through an admin-only summary function like the poll results.
6. **Paid membership**, as suggested after work order 3.
