# 0023. Finish reading, the star, and story card icons

- **Status:** Accepted
- **Date:** 2026-12-08

## Context

Work order 4 adds a Finish reading button (with Undo), a star to save a story to My Library, and status icons on the shared story card, for signed-in readers only.

## Decision

- **Finish reading** sits after the story text and its ornament, above the previous/next links. It sets `finished_at` and clears both positions and `prompt_pending`. The Server Action first reads the row and returns the cleared positions, so **Undo** in the snackbar can put them back exactly. After finishing, an **Up next: …** button links to the next story in the storyline, if there is one. Finishing also stops automatic saves for the rest of that visit (otherwise the end of the story would be saved as a new position straight away).
- **A finished story** shows **Finished ✓** as a tonal, non-pressable label (the check is the icon), with a **Mark as not finished** text button. Reading it again saves positions again, but it stays finished until un-finished.
- **Signed-out readers** see a link, "Sign in to keep track of the stories you finish", instead (only on stories they can read).
- **The star** (`components/reading/save-story-button.tsx`) is one component, used on cards and in the reader toolbar. Its label is "Save story" or "Saved", the icon is filled when saved, and it updates at once (it changes back if saving fails). Snackbars: "Saved to My Library", or "Removed from My Library" with Undo. An optional shared store lets My Library keep two copies of the same story's star in step.
- **The star on a card is its own button,** not inside the card's link. The card's title link is stretched over the card, and the corner sits above it (`z-10`), so pressing the star never opens the story. In the page order it comes straight after the title link, so keyboard users reach it right after the story.
- **Card corner icons:** a filled bookmark when there's a manual bookmark, a check when finished, then the star. They're in the world colour (`world-ink`, readable in light and dark). Screen readers hear the state with the title, e.g. "The Glass Sea (Saved, Bookmarked)". An automatic position alone shows no icon, only a slim progress bar at the bottom of the card. My Library's Continue reading adds "About 40% read".
- **Locked stories show no star or icons,** because they can't be saved (the database refuses new rows for stories you can't read).
- **One query per page:** `getCardStatuses(ids)` (`lib/reading/cards.ts`) fetches the icons for every card in the list at once. It returns nothing, without asking the database, for visitors, and nothing if the `story_progress` table isn't set up yet (no icons, no stars, no errors).
- **No page refresh after these actions:** each button updates itself straight away. A page reached with the browser's Back button may show the icons as they were until it's reloaded or visited again.

## Alternatives considered

- **Star inside the card link (nested button):** invalid HTML, and clicking it would also open the story.
- **Refreshing the page after every action:** always exact, but each tap would re-render the whole page on the server, and the reader page would redo its work.

## Consequences

- The shared story card has two new optional props (`reading`, `showProgress`) and an `id`; all existing uses work unchanged.
