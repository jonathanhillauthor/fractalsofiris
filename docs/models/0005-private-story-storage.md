# 0005. Story files in a private Supabase bucket

- **Status:** Superseded by 0012 (story text)
- **Date:** 2026-12-05

## Context

Stories are the author's paid and member content. They must be readable on the site by people with the right access, but must not be downloadable via public links, guessable URLs, or the public GitHub repo.

## Decision

- Store story files in a **private Supabase Storage bucket**.
- Enforce access with **Row Level Security** policies that check the reader's access to the story's library (see [0006](0006-configurable-access-as-data.md)).
- Serve content to permitted readers through **short-lived signed URLs** (or by reading the file on the server), never permanent public URLs.
- **Story files are never committed to Git.**

## Alternatives considered

- **Public bucket with hard-to-guess file names:** Simple, but anyone with a link can share it forever.
- **Stories stored in the Git repo / built into pages:** Free and easy, but the content becomes public in the repo and in the built site.
- **Story text stored in database rows:** Possible, and can be reconsidered for some formats, but files suit long manuscripts and future audio better.

## Consequences

- Reading a story always goes through an access check. Links expire, which limits sharing.
- Storage policies must be written and tested carefully. A mistake there could expose paid content.
- Uploading stories needs an author-only upload flow (or the Supabase dashboard), not Git.
