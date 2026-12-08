# 0014. Admin area and story editing: guard, import, editor, sanitising

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

Work order 3 Stage 5: a private admin area where the author creates stories by pasting text or importing .docx/.pdf, edits them in a rich-text editor, previews and publishes them, and manages worlds and storylines.

## Decision

- **Three-layer guard for `/admin`:** `proxy.ts` answers 404 to anyone who isn't the author (it looks up the role); `app/admin/layout.tsx` checks again on the server before rendering; every admin Server Action re-checks (`requireAdmin()` in `lib/admin.ts`). Underneath, row-level security only lets the author write. Non-admins see "page not found", so the area doesn't advertise itself.
- **.docx import: `mammoth`** (mature, widely used, converts Word styles to clean HTML). Word's Title/Heading 1 become headings, Heading 2/3 subheadings; bold and italics are kept. **Images are dropped for now** (the admin sees a note).
- **.pdf import: `unpdf`** (a maintained, server-friendly packaging of Mozilla's PDF.js). PDFs have no paragraphs, only positioned lines, so `lib/import/pdf-paragraphs.ts` rebuilds them from line gaps, indents and short sentence-ending lines, detects headings by font size, drops page numbers, and re-joins hyphenated words. The admin is told to check the result. Scanned PDFs (pictures of text) can't be imported.
- Files are checked by their first bytes, not only their name, and limited to 3.5 MB (Server Action body limit raised to 4 MB; Vercel's request limit is 4.5 MB). The original file isn't stored (see 0012).
- **Pasted plain text:** blank lines separate paragraphs; a line of `***` (or `#`, `⁂`, `---`) becomes a scene break.
- **Editor: Tiptap** (built on ProseMirror, well maintained, headless so it takes our M3 styling). Limited to paragraphs, two heading levels, bold, italic, block quotes and scene breaks (`<hr>`), plus undo/redo. It loads in the browser only.
- **Sanitising: `sanitize-html`** with an allow-list of exactly those tags and no attributes, applied when saving *and* again when showing a story. Scripts, styles, links, images and Word's leftover markup are removed.
- **Preview** renders the saved story with the same reader component readers get.
- **Publishing** sets the access level and, if ticked, notifies subscribers (popup and email, Stage 9). Re-publishing keeps the original publish date, and only the first publish notifies. A story without text can't be published.
- **Ordering** uses up/down buttons (accessible by keyboard) rather than drag and drop.

## Alternatives considered

- **`pdf-parse`:** popular but unmaintained for years and returns only flat text, so paragraphs can't be rebuilt.
- **DOMPurify (`isomorphic-dompurify`):** excellent, but needs a simulated browser (jsdom) on the server; `sanitize-html` doesn't.
- **A Markdown editor:** simpler, but less familiar for a fiction writer than a word-processor-style editor.
- **Drag-and-drop reordering:** nicer with a mouse, harder with a keyboard or screen reader, and needs another library.

## Consequences

- The import is good for typical manuscripts; unusual PDF layouts (two columns, drop caps) will need tidying in the editor.
- Supporting images later means a storage bucket for story images, an allowed `<img>` tag, and import support in mammoth.
