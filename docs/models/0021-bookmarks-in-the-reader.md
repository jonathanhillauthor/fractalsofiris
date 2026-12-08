# 0021. Bookmarks in the reader: positions, automatic saving and opening

- **Status:** Accepted
- **Date:** 2026-12-08

## Context

Work order 4 asks for one manual bookmark and one automatic "where you left off" position per story. Opening a story should jump to the bookmark by default. Story text is HTML that the admin can edit after people have bookmarked it, so a position has to survive small edits.

## Decision

- **Blocks:** after sanitising, the server numbers each top-level block (`p`, `h2`, `h3`, `blockquote`, `hr`) with `data-block="N"` (`lib/reading/blocks.ts`). Sanitised HTML has no attributes and only a few tags, so a small tag scanner is enough; no extra HTML parser is added. It also lists each block's first 60 characters (snippet) and word count, and the page passes that list to the browser.
- **Snippets come from the server's list, not the browser's text**, so the snippet saved and the snippet compared later are always made the same way.
- **Finding a position again** (`resolvePosition` in `lib/reading/position.ts`) happens **on the server** when the page loads: same block number if it still starts with the snippet; otherwise the block whose text best matches the snippet (at least 60% alike, nearest to the old place on a tie); otherwise the block at the same distance down the story (by words). The browser only gets block numbers.
- **Current position** = the first block whose top is at or below the bottom of the reader's toolbar. A scene break (`hr`) is skipped in favour of the paragraph after it.
- **Reader toolbar:** a slim bar under the site header that sticks while you read (signed-in readers only), holding the story title or the "Resumed…" banner, the star (stage 3), the bookmark button, and a menu with "Go to bookmark" and "Remove bookmark". The site's header is shared by every page, so the reader gets its own bar instead of adding buttons to the site header.
- **Bookmark ribbon:** a bookmark icon in the world colour with the label "Your bookmark". It sits in the left margin from 768px wide, and at the start of the paragraph on narrower screens. The browser adds it straight into the story text (the server-rendered text isn't React-managed), as static markup.
- **Automatic position:** saved through `POST /api/reading-progress` at most every 10 seconds while scrolling, and when the page is hidden (`visibilitychange`), closed (`pagehide`, with `navigator.sendBeacon`) or left inside the site (`fetch` with `keepalive`). It is only saved after the reader has scrolled themselves, so just opening a story (or our own jump) doesn't move it. It's always stored, even with a manual bookmark.
- **The route handler** (not a Server Action) receives these saves, because beacons sent while a page closes can't call Server Actions. It checks that the request comes from our own site (Origin host = request host), checks the body (`lib/reading/validate.ts`), and only works for signed-in readers. The button actions (bookmark, remove, answers) are Server Actions in `app/stories/actions.ts`.
- **Opening:** target = manual bookmark, else automatic position, else the top. Finished stories, `?from=start`, links with a `#fragment` and a target of block 0 all open at the top. The jump waits for the fonts to load. It scrolls smoothly unless the reader prefers reduced motion. The banner "Resumed from your bookmark" / "Resumed where you left off" with **Start from the beginning** sits inside the toolbar (so it never covers the text) and goes after 8 seconds or when the reader scrolls.
- **Opening a story** also records `last_opened_at` (for sorting Continue reading).
- **Settings** (5 blocks, 300 words, 10 seconds, 8 seconds, 60 characters) are in `lib/reading/config.ts`.
- **No keyboard shortcut** for bookmarking (optional in the order): a single-key shortcut could clash with screen readers' own keys.
- **If the `story_progress` table doesn't exist yet,** the reader quietly works as before (no toolbar), instead of showing an error.
- **`/dev/reader`** (development only, like `/dev/preview`) shows the reader with made-up bookmark data, to check the jump, banner, ribbon and questions without signing in.

## Alternatives considered

- **Restoring positions in the browser:** would need the stored snippets sent to the browser and the same matching code there. Doing it on the server keeps the browser code small.
- **Saving positions as a scroll offset or percentage only:** breaks as soon as text is edited, or the font or screen size changes.
- **Character offsets within a paragraph:** the order allowed 0 for now; paragraphs are short enough that the paragraph start is a good place to resume.
- **A Server Action for automatic saves:** can't be sent reliably while the tab is closing.

## Consequences

- Positions survive edits that move, add or delete paragraphs, and fall back gracefully.
- The page sends a short snippet and a word count per paragraph to the browser, which adds a little to the page size for very long stories.
