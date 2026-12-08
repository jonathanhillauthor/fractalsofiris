# 0024. My Library page and navigation

- **Status:** Accepted
- **Date:** 2026-12-08

## Context

Work order 4 adds My Library, open to everyone, with separate Continue reading and Saved stories sections for signed-in readers and a sign-in card for visitors. The Story Library already uses `/library`. The nav gains My Library (and, in stage 5, Fractals Map).

## Decision

- **Route `/my-library`**, linked in the header nav after Story Library, in the mobile drawer, and in the avatar menu for signed-in readers.
- **Visitors** get the page heading and a card, "Sign in to save and bookmark stories", with a filled **Sign in** button (`/login`) and an outlined **Create a free account** button (`/signup`). The sign-in pages **don't support `?next=`** today, and the order says not to change auth to add it, so the links have no `next` and visitors land where sign-in normally sends them. The card is chosen on the server (no flash), and no reading data is queried for visitors.
- **Signed-in readers:** two sections with their own headings:
  - **Continue reading:** bookmark or automatic position, not finished, newest `last_opened_at` first, each card with "About N% read" and a progress bar. The card links to the story, which opens at their place by default.
  - **Saved stories:** starred, newest saved first.
  A story can be in both. Each section has a friendly empty state with a link to the Story Library.
- **Finished (optional) is built:** a collapsed `<details>` section, "Finished (N)", only shown when there's at least one. It's a native disclosure, so it works with the keyboard and screen readers without extra code.
- **Un-starring** in Saved stories hides the card straight away. The snackbar's Undo brings it back. A shared store on the page keeps both copies of a story's star (in Continue reading and Saved) in step.
- **Locked or unpublished stories** are left out of every section (published and readable by this reader only). The sorting rules are `sortMyLibrary` in `lib/reading/my-library-lists.ts`, unit-tested.
- **If the `story_progress` table isn't set up yet,** signed-in readers see the "not set up yet" card naming `supabase/bookmarks-library-map-all.sql`.
- **Header breakpoint moved from 768px to 1024px.** With four (soon five) links, the header crowded at 768px: links wrapped and the site name was cut off. Below 1024px the links are in the drawer (menu button), as on phones. Nav labels no longer wrap.

## Alternatives considered

- **Adding `?next=` support to sign-in:** a better experience, but it's a change to work order 1's auth, which this order rules out. Suggested for a later order.
- **Redirecting visitors to sign in:** the order changed this on 2026-12-08: the page is open to everyone.
- **Smaller nav labels or icons only, to keep the 768px breakpoint:** harder to read, and still tight once Fractals Map is added.

## Consequences

- Tablets in portrait (768–1023px) now use the drawer instead of the top links.
- After signing in from My Library, readers have to click My Library again.
