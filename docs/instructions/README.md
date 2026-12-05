# docs/instructions/

Temporary work orders and reference material for Claude. Everything in this folder **except this README and `_TEMPLATE.md` is git-ignored**. Work orders are short-lived, and screenshots would bloat the repo.

## Naming

- One work order per markdown file, named `YYYY-MM-DD-short-name.md`, e.g. `2026-12-05-home-page.md`.
- Screenshots, mockups and other files for that work order go in a subfolder with the same name, e.g. `2026-12-05-home-page/`.
- Start a new work order by copying `_TEMPLATE.md`.

## Workflow

1. **Assign:** The author points Claude to a work order.
2. **Read first:** Before starting, Claude reads the work order and everything it references (files in its subfolder, other files in this folder, links).
3. **Do the work.**
4. **Report:** When finished, Claude shows the work order's "Done when" checklist with each item checked off (or explains any item that isn't).
5. **Confirm:** The author reviews and confirms.
6. **Clean up (only after confirmation):** Claude deletes the work order file and its subfolder, and records any architectural decision it produced as a new record in [`docs/models/`](../models/README.md).
