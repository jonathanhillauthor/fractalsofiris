-- Whole site v1, part 1: access levels, worlds, storylines, stories.
--
-- Additive only: nothing from the fan-accounts migration is dropped or renamed.
-- Safe to run more than once (IF NOT EXISTS / CREATE OR REPLACE / ON CONFLICT).
--
-- Who can see what (enforced here with row-level security, and again in the app):
--   * worlds, access levels: everyone.
--   * storylines: everyone, once they have at least one published story; the author sees all.
--   * stories (title, summary, page count): everyone when published; the author sees drafts.
--   * story_bodies (the story text): only people whose access level allows that story.

-------------------------------------------------------------------------------
-- 1. Profiles: email preference and a private unsubscribe token
-------------------------------------------------------------------------------
-- The existing `role` column ('fan' or 'author') is reused: the author is the
-- site's admin (decision 0011), so no new role column is needed.
alter table public.profiles
  add column if not exists email_notifications boolean not null default true,
  add column if not exists unsubscribe_token uuid not null default gen_random_uuid();

create unique index if not exists profiles_unsubscribe_token_key on public.profiles (unsubscribe_token);

comment on column public.profiles.email_notifications is
  'Send this person an email when a new story, poll or announcement goes out. On by default.';
comment on column public.profiles.unsubscribe_token is
  'Secret used in the "turn off emails" link in every notification email.';

-- Users may now also change their own email preference (and still nothing else new).
grant update (email_notifications) on table public.profiles to authenticated;

-- Readable alias: the author is the admin.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_author();
$$;

revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-------------------------------------------------------------------------------
-- 2. Access levels
-------------------------------------------------------------------------------
-- Each story has one access level. A reader can open a story when their own
-- rank is at least the level's rank. Today: everyone = 0, free account = 10.
-- A paid tier later is one more row (e.g. 'members', rank 20) plus a rule for
-- who holds that rank in public.user_access_rank().
create table if not exists public.access_levels (
  key         text primary key check (key ~ '^[a-z][a-z0-9_]{1,30}$'),
  name        text not null check (char_length(name) between 1 and 60),
  description text check (char_length(description) <= 200),
  rank        integer not null unique check (rank >= 0),
  created_at  timestamptz not null default now()
);

comment on table public.access_levels is
  'Who may read a story. Higher rank = more restricted. See user_access_rank().';

alter table public.access_levels enable row level security;
revoke all on table public.access_levels from anon, authenticated;
grant select on table public.access_levels to anon, authenticated;
grant insert, update, delete on table public.access_levels to authenticated;

drop policy if exists "Anyone can read access levels" on public.access_levels;
create policy "Anyone can read access levels"
  on public.access_levels for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin manages access levels" on public.access_levels;
create policy "Admin manages access levels"
  on public.access_levels for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

insert into public.access_levels (key, name, description, rank) values
  ('everyone', 'Everyone', 'Anyone, including visitors without an account.', 0),
  ('free', 'Free account', 'Anyone who is signed in.', 10)
on conflict (key) do nothing;

-- The current reader's rank: visitors get the 'everyone' rank; anyone signed in
-- gets the 'free' rank. (Paid plans will raise this later.)
create or replace function public.user_access_rank()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select rank from public.access_levels
      where key = case when (select auth.uid()) is null then 'everyone' else 'free' end),
    0
  );
$$;

revoke execute on function public.user_access_rank() from public;
grant execute on function public.user_access_rank() to anon, authenticated;

-------------------------------------------------------------------------------
-- 3. Worlds
-------------------------------------------------------------------------------
create table if not exists public.worlds (
  id          uuid primary key default gen_random_uuid(),
  position    integer not null,
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  name        text not null check (char_length(name) between 1 and 60),
  color       text not null check (color ~ '^#[0-9A-Fa-f]{6}$'),
  -- An icon name from the fixed list in lib/world-symbols.ts (the admin page offers a dropdown).
  symbol      text not null check (symbol ~ '^[a-z][a-z-]{0,30}$'),
  description text check (char_length(description) <= 500),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.worlds is 'The 12 story worlds. Names, colours and symbols are edited on /admin.';

drop trigger if exists worlds_set_updated_at on public.worlds;
create trigger worlds_set_updated_at
  before update on public.worlds
  for each row execute function public.set_updated_at();

alter table public.worlds enable row level security;
revoke all on table public.worlds from anon, authenticated;
grant select on table public.worlds to anon, authenticated;
grant insert, update, delete on table public.worlds to authenticated;

drop policy if exists "Anyone can read worlds" on public.worlds;
create policy "Anyone can read worlds"
  on public.worlds for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin manages worlds" on public.worlds;
create policy "Admin manages worlds"
  on public.worlds for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- The twelve worlds (real names since work order 5, decision 0027). Only
-- added to an empty table: once the worlds exist, re-running this file never
-- adds or changes any (their names and addresses may have been edited).
insert into public.worlds (position, slug, name, color, symbol)
select v.position, v.slug, v.name, v.color, v.symbol
from (values
  (1,  'iris',      'Iris',      '#1E4FD8', 'planet-iris'),
  (2,  'voepoeph',  'Voepoeph',  '#7B2FBF', 'planet-voepoeph'),
  (3,  'thoethue',  'Thoethue',  '#C62839', 'planet-thoethue'),
  (4,  'ngruevm',   'Ngruevm',   '#D2600F', 'planet-ngruevm'),
  (5,  'zeiilesh',  'Zeiilesh',  '#B8930A', 'planet-zeiilesh'),
  (6,  'wrul',      'Wrul',      '#1F8A4C', 'planet-wrul'),
  (7,  'tashade',   'Tashade',   '#8BE0A4', 'planet-tashade'),
  (8,  'chingiide', 'Chingiide', '#FFE36B', 'planet-chingiide'),
  (9,  'beshieth',  'Beshieth',  '#FFB570', 'planet-beshieth'),
  (10, 'thangaz',   'Thangaz',   '#FF8A8A', 'planet-thangaz'),
  (11, 'zahnod',    'Zahnod',    '#C9A0FF', 'planet-zahnod'),
  (12, 'shgoyar',   'Shgoyar',   '#7CC4FF', 'planet-shgoyar')
) as v (position, slug, name, color, symbol)
where not exists (select 1 from public.worlds);

-------------------------------------------------------------------------------
-- 4. Storylines
-------------------------------------------------------------------------------
create table if not exists public.storylines (
  id          uuid primary key default gen_random_uuid(),
  world_id    uuid not null references public.worlds (id) on delete cascade,
  position    integer not null default 0,
  slug        text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  title       text not null check (char_length(title) between 1 and 100),
  description text check (char_length(description) <= 1000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (world_id, slug)
);

create index if not exists storylines_world_id_idx on public.storylines (world_id, position);

drop trigger if exists storylines_set_updated_at on public.storylines;
create trigger storylines_set_updated_at
  before update on public.storylines
  for each row execute function public.set_updated_at();

alter table public.storylines enable row level security;
revoke all on table public.storylines from anon, authenticated;
grant select on table public.storylines to anon, authenticated;
grant insert, update, delete on table public.storylines to authenticated;

-- A first storyline in the first world, only while there are no storylines.
insert into public.storylines (world_id, position, slug, title)
select id, 1, 'storyline-1', 'Storyline 1' from public.worlds
where not exists (select 1 from public.storylines)
order by position
limit 1
on conflict (world_id, slug) do nothing;

-------------------------------------------------------------------------------
-- 5. Stories (everything except the text)
-------------------------------------------------------------------------------
create table if not exists public.stories (
  id            uuid primary key default gen_random_uuid(),
  storyline_id  uuid not null references public.storylines (id) on delete cascade,
  position      integer not null default 0,
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  title         text not null check (char_length(title) between 1 and 200),
  summary       text not null default '' check (char_length(summary) <= 600),
  -- Pages shown to readers = ceil(word_count / 250), at least 1 (lib/config.ts).
  word_count    integer not null default 0 check (word_count >= 0),
  status        text not null default 'draft' check (status in ('draft', 'published')),
  access_level  text not null default 'free' references public.access_levels (key) on update cascade,
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists stories_storyline_id_idx on public.stories (storyline_id, position);
create index if not exists stories_published_at_idx on public.stories (published_at desc) where status = 'published';

drop trigger if exists stories_set_updated_at on public.stories;
create trigger stories_set_updated_at
  before update on public.stories
  for each row execute function public.set_updated_at();

alter table public.stories enable row level security;
revoke all on table public.stories from anon, authenticated;
grant select on table public.stories to anon, authenticated;
grant insert, update, delete on table public.stories to authenticated;

drop policy if exists "Anyone can read published stories" on public.stories;
create policy "Anyone can read published stories"
  on public.stories for select
  to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

drop policy if exists "Admin manages stories" on public.stories;
create policy "Admin manages stories"
  on public.stories for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Storyline policies come after the stories table, because they look at it.
drop policy if exists "Anyone can read storylines with published stories" on public.storylines;
create policy "Anyone can read storylines with published stories"
  on public.storylines for select
  to anon, authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1 from public.stories s
      where s.storyline_id = storylines.id and s.status = 'published'
    )
  );

drop policy if exists "Admin manages storylines" on public.storylines;
create policy "Admin manages storylines"
  on public.storylines for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-------------------------------------------------------------------------------
-- 6. "Can this person read this story?"
-------------------------------------------------------------------------------
-- The single answer used by row-level security on story_bodies, and mirrored
-- in the app by canReadStory() in lib/access.ts.
create or replace function public.can_read_story(target_story_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1
    from public.stories s
    join public.access_levels l on l.key = s.access_level
    where s.id = target_story_id
      and s.status = 'published'
      and l.rank <= public.user_access_rank()
  );
$$;

revoke execute on function public.can_read_story(uuid) from public;
grant execute on function public.can_read_story(uuid) to anon, authenticated;

-------------------------------------------------------------------------------
-- 7. Story text, kept apart so locked text never leaves the database
-------------------------------------------------------------------------------
create table if not exists public.story_bodies (
  story_id    uuid primary key references public.stories (id) on delete cascade,
  -- Sanitised HTML (paragraphs, headings, bold, italic, scene breaks).
  content     text not null default '',
  updated_at  timestamptz not null default now()
);

comment on table public.story_bodies is
  'Story text. Row-level security only returns a row to readers allowed to read the story.';

drop trigger if exists story_bodies_set_updated_at on public.story_bodies;
create trigger story_bodies_set_updated_at
  before update on public.story_bodies
  for each row execute function public.set_updated_at();

alter table public.story_bodies enable row level security;
revoke all on table public.story_bodies from anon, authenticated;
grant select on table public.story_bodies to anon, authenticated;
grant insert, update, delete on table public.story_bodies to authenticated;

drop policy if exists "Readers with access can read story text" on public.story_bodies;
create policy "Readers with access can read story text"
  on public.story_bodies for select
  to anon, authenticated
  using (public.can_read_story(story_id));

drop policy if exists "Admin manages story text" on public.story_bodies;
create policy "Admin manages story text"
  on public.story_bodies for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
