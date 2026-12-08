# 0013. Testing migrations and RLS with PGlite instead of a local Supabase

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

The work order allows testing migrations on a local Supabase (`supabase start`), which needs Docker. This computer has no Docker, and the hosted project must not be changed during the unattended run. Untested row-level security is the biggest risk in this work: a mistake could expose locked story text.

## Decision

Test with **PGlite** (`@electric-sql/pglite`, a dev dependency): real PostgreSQL 17 compiled to WebAssembly, running inside the test runner. `supabase/tests/db-harness.ts` creates small stand-ins for the parts of Supabase the migrations use (the `anon` and `authenticated` roles, `auth.users`, `auth.uid()`, and the storage tables from work order 1), then runs the real migration files. `supabase/tests/database.test.ts` acts as a visitor, a fan and the admin and checks what each can read and change, and checks that the combined SQL file applies twice on top of a work-order-1 database. Runs with `npm test`, no setup.

## Alternatives considered

- **Local Supabase with Docker:** closest to production, but not available here, and installing Docker is outside what the run may change.
- **Testing against the hosted project:** not allowed during the run, and risky.
- **No database tests:** fastest, but leaves RLS unverified.

## Consequences

- RLS and constraints are tested on every `npm test`, in about 15 seconds.
- The stand-ins are not Supabase. Things they don't cover: the real API layer (PostgREST), real Supabase Auth, storage policies in practice, and anything that depends on Supabase's own default grants. A final check on the hosted project after applying the SQL is still needed (the report lists the steps).
