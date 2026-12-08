# 0010. Project docs live inside the repo in docs/

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

Decision 0008 kept work orders and decision records outside the repository in `C:\Users\batjo\dev\docs`. In practice the Claude desktop app couldn't save files there (it only had access to the repo folder), so the folder was moved into the repo, and Jonathan committed it in `f9c154b` ("Add docs and whole-site work order"). Work order 3 also asks for its progress log and report in `docs/reports/`.

## Decision

Keep project documentation in the repository at `fractalsofiris/docs/`:

- `docs/instructions/`: work orders (deleted once Jonathan confirms they're done).
- `docs/models/`: decision records.
- `docs/reports/`: progress logs and final reports from long runs.

They are committed with the code. Never put secrets, passwords or private story text in them.

## Alternatives considered

- **Keep them outside the repo (0008):** the desktop app couldn't write there, which broke the workflow.
- **A separate docs repository:** one more thing to manage.

## Consequences

- Decision records are versioned and backed up on GitHub along with the code.
- Anything in `docs/` can be seen by anyone who can see the GitHub repo. Keep screenshots and work orders free of private information.
- Claude Code no longer needs `--add-dir ..\docs`.
- Supersedes [0008](0008-docs-outside-repo.md).
