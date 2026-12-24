-- Story year, suggested pre-reads, and private account names.
-- Additive (one function gets stricter). Safe to run more than once.

-------------------------------------------------------------------------------
-- 1. The year a story takes place, on the Fractals Map's calendar
-------------------------------------------------------------------------------
-- Optional. Decimals allowed (12.5), and negative for years before year 0.
alter table public.stories
  add column if not exists year numeric(8, 2);

comment on column public.stories.year is
  'The year the story takes place, on the same calendar as the Fractals Map. Null = not shown.';

-------------------------------------------------------------------------------
-- 2. Suggested pre-reads: stories to read before this one
-------------------------------------------------------------------------------
create table if not exists public.story_prereads (
  story_id    uuid not null references public.stories (id) on delete cascade,
  preread_id  uuid not null references public.stories (id) on delete cascade,
  position    integer not null default 0,
  primary key (story_id, preread_id),
  check (story_id <> preread_id)
);

create index if not exists story_prereads_preread_id_idx on public.story_prereads (preread_id);

comment on table public.story_prereads is
  'Stories the author suggests reading before a story. Suggestions only: they never lock anything.';

alter table public.story_prereads enable row level security;
revoke all on table public.story_prereads from anon, authenticated;
grant select on table public.story_prereads to anon, authenticated;
grant insert, update, delete on table public.story_prereads to authenticated;

-- Readers see a suggestion only when they can see both stories (the stories
-- table's own rules apply inside these checks, so drafts stay hidden).
drop policy if exists "Read pre-reads of visible stories" on public.story_prereads;
create policy "Read pre-reads of visible stories"
  on public.story_prereads for select
  to anon, authenticated
  using (
    exists (select 1 from public.stories s where s.id = story_id)
    and exists (select 1 from public.stories p where p.id = preread_id)
  );

drop policy if exists "Admin manages pre-reads" on public.story_prereads;
create policy "Admin manages pre-reads"
  on public.story_prereads for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-------------------------------------------------------------------------------
-- 3. Account names are private: only for the account's owner and the author
-------------------------------------------------------------------------------
-- This function used to give anyone the name and picture of any account.
create or replace function public.get_public_profiles(user_ids uuid[])
returns table (id uuid, display_name text, avatar_path text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.display_name, p.avatar_path
  from public.profiles p
  where p.id = any (user_ids)
    and (p.id = (select auth.uid()) or (select public.is_admin()));
$$;

revoke execute on function public.get_public_profiles(uuid[]) from public, anon;
grant execute on function public.get_public_profiles(uuid[]) to authenticated;

comment on table public.profiles is
  'One row per user. Private to the owner; the author can also see names and pictures (via get_public_profiles).';
