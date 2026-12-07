# 0019. Quality checks and the development preview page

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

Work order 3 Stage 10 asks for checks at 360px and desktop in both themes, keyboard use, no hard-coded colours, sensible empty, loading and error states, and a Lighthouse accessibility score of 90+ on `/` and `/login`. Without the new database tables most pages show their "not set up yet" state, so the components also need checking with sample data.

## Decision

- **Lighthouse is a dev-only npm package** (`lighthouse`, Google's own tool), run against the production build with the installed Chrome. Dark mode is checked with axe-core (the engine inside Lighthouse) through Chrome in dark mode. Nothing is installed globally.
- **Keep `/dev/preview`**: a page with sample worlds, cards, excerpts, polls, the notification list, the editor and the reader. It answers "page not found" outside development (`npm run dev`), so visitors can't reach it. It's how the look can be checked without data, and how future design changes can be checked quickly.
- **Colours:** components use only theme colours. The exceptions are deliberate: a world's own colour (data chosen on /admin) and the notification email, whose colours are fixed because email apps don't support the site's theme.

## Alternatives considered

- **Delete `/dev/preview`:** less code, but loses a quick way to see every component.
- **Lighthouse through `npx` without installing:** downloads to a cache outside the repository, which this run avoids.

## Consequences

- The preview needs updating when components change (TypeScript flags broken props).
- `npm install` downloads Lighthouse for development; it isn't part of the live site.
