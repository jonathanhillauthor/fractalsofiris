# 0001. Next.js (App Router, TypeScript, Tailwind) instead of a Vite SPA

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The site has two very different halves: public pages (author info, books, story previews) that need to be found by search engines and shared on social media, and a protected area for fans and the author (accounts, memberships, reading stories, admin). We want one codebase, one deployment, and a stack that is well documented for a developer who is new to web development.

## Decision

Build the site with **Next.js using the App Router**, written in **TypeScript**, styled with **Tailwind CSS**, with no `src/` folder.

## Alternatives considered

- **Vite + React single-page app (SPA):** Simple, but pages are rendered in the browser, so search engines and link previews see a mostly empty page unless extra prerendering is added. Protected server-side logic would need a separate backend.
- **Separate static site for public pages + SPA for the members area:** Good SEO, but two apps to build, deploy and keep visually consistent.
- **Plain JavaScript instead of TypeScript:** Less setup, but TypeScript catches many mistakes before they reach the live site.

## Consequences

- Public pages are rendered on the server, so they're SEO- and share-friendly. Protected pages and server logic live in the same app.
- We must follow the conventions of the installed Next.js version (16.x), which differ from older tutorials. For example, `middleware` is now `proxy`, and Cache Components require request-time data to sit inside `<Suspense>`. The bundled docs in `node_modules/next/dist/docs/` are the reference.
- Tailwind is the styling layer. The Material 3 implementation (see [0004](0004-material-3-design-system.md)) must work alongside it.
