-- Story places: spots on the twelve worlds that the author has named, saved
-- from the sky viewer (the fractal-orbital repo, /sky/). Private to the author.
-- Additive. Safe to run more than once.

create table if not exists public.story_places (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- The world's number on the map: 1 = Iris ... 12 = Shgoyar.
  world       smallint not null check (world between 1 and 12),
  name        text not null check (char_length(btrim(name)) between 1 and 80),
  -- Degrees north of the equator (negative = south), and degrees east.
  lat         double precision not null check (lat between -90 and 90),
  lon         double precision not null check (lon >= 0 and lon < 360),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.story_places is
  'Named spots on the worlds, marked in the sky viewer. Only the author can use this, and each account sees only its own.';

create index if not exists story_places_user_id_idx on public.story_places (user_id, world);

drop trigger if exists story_places_set_updated_at on public.story_places;
create trigger story_places_set_updated_at
  before update on public.story_places
  for each row execute function public.set_updated_at();

alter table public.story_places enable row level security;
revoke all on table public.story_places from anon, authenticated;
grant select, delete on table public.story_places to authenticated;
-- The owner is filled in by the database and can't be set or changed.
grant insert (world, name, lat, lon), update (world, name, lat, lon) on table public.story_places to authenticated;

drop policy if exists "Author manages own story places" on public.story_places;
create policy "Author manages own story places"
  on public.story_places for all
  to authenticated
  using (user_id = (select auth.uid()) and (select public.is_admin()))
  with check (user_id = (select auth.uid()) and (select public.is_admin()));
