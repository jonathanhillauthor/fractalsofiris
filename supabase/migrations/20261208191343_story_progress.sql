-- Bookmarks, My Library and finished stories: one row per reader per story.
--
-- Additive only: nothing existing is dropped or renamed.
-- Safe to run more than once (IF NOT EXISTS / DROP POLICY IF EXISTS).
--
-- What a row holds (decision 0020):
--   * manual_*   : the one bookmark the reader set by hand (null = none).
--   * auto_*     : the latest "where you left off" position, saved as they read.
--   * saved_at   : the star ("save to My Library"); null = not saved.
--   * finished_at: "Finish reading" was pressed; null = not finished.
--   * last_opened_at: for sorting "Continue reading".
--   * prompt_pending: they left (closed the tab) a good way past their manual
--     bookmark, so ask "move your bookmark?" next time they open the story.
--
-- A position is a block number in the story text (paragraph, heading, scene
-- break), an offset inside it, the first ~60 characters of that block (to find
-- it again after an edit) and how far down the story it is (0 to 1).
--
-- "Never read" (a later filter): stories with no row, or a row with no
-- finished_at and no manual or auto position.
--
-- Personal reading data: only the reader can see or change their rows. The
-- admin gets no extra access.

create table if not exists public.story_progress (
  user_id            uuid not null references auth.users (id) on delete cascade,
  story_id           uuid not null references public.stories (id) on delete cascade,

  manual_block_index integer check (manual_block_index >= 0),
  manual_char_offset integer check (manual_char_offset >= 0),
  manual_snippet     text check (char_length(manual_snippet) <= 200),
  manual_progress    real check (manual_progress between 0 and 1),
  manual_set_at      timestamptz,

  auto_block_index   integer check (auto_block_index >= 0),
  auto_char_offset   integer check (auto_char_offset >= 0),
  auto_snippet       text check (char_length(auto_snippet) <= 200),
  auto_progress      real check (auto_progress between 0 and 1),
  auto_updated_at    timestamptz,

  saved_at           timestamptz,
  finished_at        timestamptz,
  last_opened_at     timestamptz not null default now(),
  prompt_pending     boolean not null default false,

  primary key (user_id, story_id),
  -- A position is either there (block and progress) or not there at all.
  constraint story_progress_manual_complete check ((manual_block_index is null) = (manual_progress is null)),
  constraint story_progress_auto_complete check ((auto_block_index is null) = (auto_progress is null))
);

comment on table public.story_progress is
  'Per reader, per story: manual bookmark, automatic position, saved (star), finished (check). Private to the reader.';
comment on column public.story_progress.prompt_pending is
  'True when the reader left a good distance past their manual bookmark without being asked; they are asked on the next open.';

-- "Continue reading" lists a reader's stories, newest opened first.
create index if not exists story_progress_user_opened_idx
  on public.story_progress (user_id, last_opened_at desc);
-- Cascading deletes when a story is removed.
create index if not exists story_progress_story_id_idx on public.story_progress (story_id);

alter table public.story_progress enable row level security;

revoke all on table public.story_progress from anon, authenticated;
grant select, insert, update, delete on table public.story_progress to authenticated;

drop policy if exists "Readers see their own progress" on public.story_progress;
create policy "Readers see their own progress"
  on public.story_progress for select
  to authenticated
  using (user_id = (select auth.uid()));

-- New rows only for yourself, and only for stories you're allowed to read.
drop policy if exists "Readers add their own progress" on public.story_progress;
create policy "Readers add their own progress"
  on public.story_progress for insert
  to authenticated
  with check (user_id = (select auth.uid()) and public.can_read_story(story_id));

drop policy if exists "Readers update their own progress" on public.story_progress;
create policy "Readers update their own progress"
  on public.story_progress for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Readers delete their own progress" on public.story_progress;
create policy "Readers delete their own progress"
  on public.story_progress for delete
  to authenticated
  using (user_id = (select auth.uid()));
