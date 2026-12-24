# 0033. Pop-ups for worlds without stories, and full screen map on iPhones

- **Status:** Accepted
- **Date:** 2026-12-24

## Context

Worlds without published stories couldn't be clicked in the library. On iPhones, the map's full screen button opened the separate map site, because iPhone browsers don't let a page go full screen.

## Decision

- In the library, a world without published stories opens a pop-up with its icon, description and "There are no stories here yet." Worlds with stories open their page as before. The author gets the same pop-up as readers, with a link to that world's drafts if there are any.
- A world's description is the one written in Admin > Worlds (`worlds.description`), everywhere on the site. Until there is one, the line in `content/worlds.ts` is shown.
- Where the browser has no full screen, the map asks this page to stretch it over everything (`?expand=1` and an "expand" message; fractal-orbital decision 0006). Other browsers use real full screen.
- The map is given this site's address (`?site=`), so its links keep readers on the address they're signed in to.

## Consequences

- The Fractals Map page needs the matching fractal-orbital version. With an older one, the button behaves as it did before.
- Safari's address bar can stay visible on iPhones.
