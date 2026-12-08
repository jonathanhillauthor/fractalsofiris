# 0006. Membership plans, libraries, and access levels are data

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The author wants free fan accounts plus paid membership plans, and story libraries whose access can change over time (e.g. a members-only library later opened to free fans). Changing these should not require a developer, a code change, or a deploy.

## Decision

Model **membership plans, libraries, and the access levels linking them as rows in the database**, managed by the author through an admin interface. Code reads these rules and never hard-codes plan names, prices, or which library a plan unlocks. Access checks (including RLS and storage policies) look up these tables.

## Alternatives considered

- **Hard-coded tiers in code (e.g. `if plan === "gold"`):** Simplest at first, but every change needs code changes and a deploy.
- **Configuration files in the repo:** Still requires a commit and deploy for each change, and isn't author-friendly.

## Consequences

- The author can create, rename, re-price, and re-assign access without code.
- The database schema and admin UI are more work up front, and access checks are slightly more complex (a lookup instead of a constant).
- Payment-provider products (when chosen) must be linked to plan rows rather than defined only in code.
