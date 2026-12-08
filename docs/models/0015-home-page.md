# 0015. Home page: content file, excerpts, latest story

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

Work order 3 Stage 6: a home page with the company name and tagline, featured excerpts chosen by the author, a "What we do" paragraph, the latest story and a "Join free" call to action.

## Decision

- **Fixed words in a content file:** the tagline and "What we do" text live in `content/home.ts`, marked PLACEHOLDER, so they can be edited without touching page code. They're code, not database rows, because they change rarely; moving them into the database (editable on /admin) is easy later.
- **Excerpts are rows** in `home_excerpts` (story, pasted text, order, shown/hidden), managed on `/admin/excerpts`. Only shown excerpts of published stories appear (enforced by RLS too). One excerpt displays large; several display in a two-column grid; none hides the section.
- **Latest story** = the published story with the most recent `published_at`, shown with the normal story card (locked styling if the visitor can't read it).
- **"Join free"** appears in the hero and as a closing card, only for visitors without an account (read from the session on the server).
- The newest open poll appears on Home too (Stage 8).

## Alternatives considered

- **Picking excerpts automatically (e.g. the first paragraph):** no work for the author, but rarely the best passage.
- **Home text in the database now:** more flexible, but more admin screens for text that changes a few times a year.

## Consequences

- Changing the tagline or "What we do" needs a small code edit and a deploy.
