# 0008. Project docs live outside the repo in C:\Users\batjo\dev\docs

- **Status:** Superseded by 0010
- **Date:** 2026-12-05

## Context

We use two kinds of working documents: temporary work orders (with screenshots and mockups) and architectural decision records. They were first created inside the repository at `fractalsofiris/docs/`. The author wants them kept in a single place outside the codebase, where both Claude Code and Claude (the chat assistant, through the desktop app) can add files directly.

## Decision

Keep project documentation in `C:\Users\batjo\dev\docs`, next to the repository (`C:\Users\batjo\dev\fractalsofiris`):

- `docs\instructions\`: temporary work orders and their reference files. Deleted once the author confirms the work is done.
- `docs\models\`: architectural decision records (this folder).

Claude Code reaches the folder as `..\docs` from the repo (start it with `claude --add-dir ..\docs`). The in-repo `docs/` folder is removed.

## Alternatives considered

- **`docs/` inside the repo:** Decision records would be versioned with the code and backed up on GitHub, but work orders and screenshots would need `.gitignore` rules, and the author prefers one shared folder outside the code.
- **A separate docs repository:** Versioned and backed up, but one more repo to manage this early on.

## Consequences

- Nothing in `docs` is committed to Git, so the decision records aren't backed up on GitHub and aren't visible from another computer. If that matters later, run `git init` in `C:\Users\batjo\dev\docs` and push it to its own private repo, or supersede this record.
- `CLAUDE.md` in the repo must point to `..\docs` so every Claude Code session finds the work orders and records.
- Supersedes nothing. It replaces the location described when records 0001–0007 were first written; their content is unchanged.
