# Progress log: Bookmarks, My Library, Finished stories and Fractals Map

Work order: [2026-12-08-bookmarks-library-map.md](../instructions/2026-12-08-bookmarks-library-map.md). Branch: `bookmarks-library-map` (not pushed).

## Stage 0: Prepare

**Done**
- Read CLAUDE.md, AGENTS.md, decisions 0001–0019, work orders 1 and 3, work order 3's report and the git log, plus the reader, story card, library data layer, migrations, database test harness and UI components.
- **Starting branch:** work order 3 (`whole-site-v1`) is **not merged into `main`**, so `bookmarks-library-map` was made from `whole-site-v1` (at `7bf3274`, "Add work order 4").
- Working tree: the only uncommitted file is `whole-site-v1-run.txt`, Jonathan's saved log of the previous run. I left it alone and didn't commit it.
- Still no Docker on this computer, so there's no local Supabase. As in work order 3 (decision 0013), migrations and row-level security are tested in PGlite.
- The sign-in and sign-up pages don't support a `?next=` return address. As the order says, My Library links to plain `/login` and `/signup`, and auth logic is unchanged.

**Skipped:** nothing.
