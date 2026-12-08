# 0022. Asking "Move your bookmark?" when leaving

- **Status:** Accepted
- **Date:** 2026-12-08

## Context

When a reader with a manual bookmark reads a good distance past it, the work order asks the site to offer to move the bookmark as they leave. Browsers don't allow custom questions when a tab closes, so the order splits it into "leaving inside the site" (a dialog) and "closing the tab" (ask on the next open, using `prompt_pending`).

## Decision

- **"A good distance"** = at least 5 blocks **and** at least 300 words past the manual bookmark (`isGoodDistancePast`, settings in `lib/reading/config.ts`). Moving backwards never counts.
- **Links inside the site:** a click listener on the whole page (in the capture phase, so it runs before Next.js's own link handling) catches clicks on links to other pages of the site. Ctrl/Cmd-clicks, new tabs, downloads, other websites and links within the same page are left alone. If the reader is a good distance past their bookmark, the navigation is stopped and the dialog asks **Move bookmark** (moves it, then goes), **Keep old bookmark** (goes) or **Cancel** (stays; Escape does the same). This covers the header, footer, drawer, breadcrumbs and previous/next links without changing each link.
- **The browser's Back button can't be stopped and asked about** without tampering with the browser history that Next.js manages. So Back is treated like closing the tab: the position is saved with `prompt_pending = true`, and the reader is asked the next time they open the story. Sign-out (a form) is treated the same way.
- **Closing the tab, refreshing or the device sleeping:** the position is sent with `sendBeacon`, with `prompt_pending = true` if they're a good distance past the bookmark and haven't been asked yet. When the reader comes back to the tab and keeps scrolling, the next save clears it again (they're still reading).
- **On the next open**, if `prompt_pending` is set and the saved position is still a good distance past the bookmark (both found in the current text), the dialog asks: "Last time you read further than your bookmark. Move your bookmark to where you left off?" **Move bookmark** copies the automatic position into the bookmark and jumps there. **Keep old bookmark**, or closing the dialog, jumps to the old bookmark. Either answer clears `prompt_pending`. `?from=start` and `#fragment` links skip the question (and leave it for next time).
- **At most once per reading visit:** once asked (or once they set or move the bookmark themselves), no more questions and no `prompt_pending` until they open the story again.
- **No generic "Leave site?" box** (`beforeunload`) is ever used.

## Alternatives considered

- **Wrapping every link in a custom component (the Next.js docs' "blocking navigation" pattern):** every link in the site would need changing, and links inside the story text or added later would be missed.
- **Intercepting Back with a duplicate history entry:** possible, but it fights the Next.js router and risks breaking Back for everyone.

## Consequences

- The question is reliable for link clicks and always arrives on the next open otherwise.
- A reader who presses Back far past their bookmark is asked next time rather than immediately.
