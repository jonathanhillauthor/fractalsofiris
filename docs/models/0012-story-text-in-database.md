# 0012. Story text in the database (story_bodies), not in storage files

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

Decision 0005 planned to keep stories as files in a private Supabase Storage bucket and serve them through signed URLs. Work order 3 asks for the text to live in a separate table, `story_bodies`, whose row-level security only returns it to readers allowed to read the story, and for stories to be pasted or imported (.docx, .pdf) and then edited in a rich-text editor.

## Decision

- Store each story's text as **sanitised HTML in `story_bodies.content`**, one row per story, protected by RLS that calls `can_read_story()`.
- Imported .docx and .pdf files are **converted to text on the server and then discarded**; the original files are not stored.
- The reader page fetches the text on the server and renders it into the page. There are no links to the text that could be shared.

## Alternatives considered

- **Private bucket with signed URLs (0005):** good for large files and audio, but editing in the browser needs the text in a form the editor can load and save, and every read would need a file download and conversion. A signed URL can also be shared while it's valid.
- **Keeping the original .docx alongside the text:** useful as a backup, but needs a storage bucket and policies for no current feature. Can be added later.

## Consequences

- The text is protected by the same database rules as everything else, and there's nothing to download.
- Postgres handles novel-length text easily, but each story is limited to what a browser can comfortably edit (a few hundred thousand words, far beyond a short story).
- Images in .docx files are dropped for now.
- The future AI-voice audiobook will produce audio files, which should still use a private bucket as 0005 describes.
- Supersedes [0005](0005-private-story-storage.md) for story text.
