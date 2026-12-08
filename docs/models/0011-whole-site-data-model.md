# 0011. Whole-site data model: worlds, storylines, stories, access levels

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

Work order 3 adds the story library, home excerpts, polls, notifications, feedback and an admin area. It listed the tables to expect and allowed a better shape where one exists. Decision 0006 requires access rules to be data, enforced with row-level security (RLS).

## Decision

- **Tables** (migrations `20261207195857` to `20261207195920`): `access_levels`, `worlds`, `storylines`, `stories`, `story_bodies`, `home_excerpts`, `feedback`, `polls`, `poll_options`, `poll_votes`, `notifications`, `notification_reads`, `email_log`. RLS is on for every table, and table privileges are granted explicitly (as in work order 1), so a missing policy fails closed.
- **Admin = the existing author role.** Work order 3 suggested a new `role` column (`reader`/`admin`). Work order 1 already created `profiles.role` (`fan`/`author`) with `is_author()`, and changing it would mean renaming values. So the author *is* the admin; `is_admin()` is an alias of `is_author()`. Making someone admin is `update profiles set role = 'author' ...`.
- **Access levels** are rows with a `key`, `name` and `rank` (`everyone` = 0, `free` = 10). A reader may open a story when their rank is at least the story's level rank. `user_access_rank()` gives visitors the `everyone` rank and anyone signed in the `free` rank. A paid tier later is a new row plus a change to that one function. The app mirrors the rule in `lib/access.ts` to decide what to *show* (locks, sign-in prompts); the database decides what text is *returned*.
- **Story text** is in `story_bodies`, a separate table whose RLS calls `can_read_story()`. Locked text is never sent, even to someone calling the API directly. See [0012](0012-story-text-in-database.md).
- **Storylines** are hidden by RLS until they have at least one published story (the admin sees all).
- **Worlds** store `name`, `slug`, `color` (hex) and `symbol` (an icon key from `lib/world-symbols.ts`, so the admin page can offer a dropdown). The list of allowed symbols lives in code, not in a database constraint, so adding one doesn't need a migration.
- **Ordering** uses a `position` number on storylines, stories, excerpts and poll options. No uniqueness on positions, so reordering is a simple swap.
- **Page count** isn't stored: `word_count` is, and pages = ceil(words / 250), minimum 1 (`WORDS_PER_PAGE` in `lib/config.ts`).
- **Polls:** one vote per person per poll via the primary key `(poll_id, user_id)`; a composite foreign key makes sure the option belongs to that poll; RLS only allows inserting your own vote into an open poll. Totals come from `get_poll_results()`, which never reveals who voted.
- **Notifications** go to every account: one `notifications` row each, plus a per-user `notification_reads` row once seen. People only see notifications created after their account was. Emails need the addresses in `auth.users`, which the website can't read, so `get_email_recipients()` (admin-only, security definer) returns them. No service-role key is needed anywhere.
- **Unsubscribe:** each profile has a secret `unsubscribe_token`; the link in every email calls `unsubscribe_email(token)`, which works without signing in.
- **Admin dashboard counts** come from `admin_stats()`, admin-only.
- **Migrations are additive and idempotent** (`if not exists`, `create or replace`, `drop policy if exists` then `create policy`, seeds with `on conflict do nothing`), so `supabase/whole-site-v1-all.sql`, generated from them by `npm run db:combined`, is safe to run on the existing database and safe to run twice. It runs in one transaction.
- **Types:** `lib/database.types.ts` is hand-written in the generator's format (generating needs Docker or a hosted push).

## Alternatives considered

- **New `role` column with `reader`/`admin`:** would duplicate the existing role and need a data migration.
- **Access as a boolean `members_only` on stories:** simpler today, but a paid tier would need a rewrite. Ranks keep it to one new row.
- **Using the Supabase service-role key on the server for emails and counts:** simpler queries, but a secret key with full access on the server is a bigger risk than two small admin-only functions.

## Consequences

- Everything the admin can change (worlds, storylines, stories, access levels, excerpts, polls) is data, as decision 0006 requires.
- `lib/database.types.ts` must be updated by hand (or regenerated) when the schema changes.
- If the author's account is ever deleted, there is no admin until another profile's role is set to `author` in the SQL editor.
