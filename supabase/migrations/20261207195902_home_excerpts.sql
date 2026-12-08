-- Whole site v1, part 2: excerpts featured on the home page.
-- The author picks a published story and pastes a passage from it.
-- Safe to run more than once.

create table if not exists public.home_excerpts (
  id          uuid primary key default gen_random_uuid(),
  story_id    uuid not null references public.stories (id) on delete cascade,
  excerpt     text not null check (char_length(excerpt) between 1 and 3000),
  position    integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists home_excerpts_position_idx on public.home_excerpts (position);

drop trigger if exists home_excerpts_set_updated_at on public.home_excerpts;
create trigger home_excerpts_set_updated_at
  before update on public.home_excerpts
  for each row execute function public.set_updated_at();

alter table public.home_excerpts enable row level security;
revoke all on table public.home_excerpts from anon, authenticated;
grant select on table public.home_excerpts to anon, authenticated;
grant insert, update, delete on table public.home_excerpts to authenticated;

-- Visitors see active excerpts of published stories only.
drop policy if exists "Anyone can read active excerpts" on public.home_excerpts;
create policy "Anyone can read active excerpts"
  on public.home_excerpts for select
  to anon, authenticated
  using (
    (select public.is_admin())
    or (
      is_active
      and exists (select 1 from public.stories s where s.id = story_id and s.status = 'published')
    )
  );

drop policy if exists "Admin manages excerpts" on public.home_excerpts;
create policy "Admin manages excerpts"
  on public.home_excerpts for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
