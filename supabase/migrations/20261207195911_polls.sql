-- Whole site v1, part 4: polls. Anyone can see open and closed polls and their
-- results; anyone signed in can vote once per open poll.
-- Safe to run more than once.

create table if not exists public.polls (
  id          uuid primary key default gen_random_uuid(),
  question    text not null check (char_length(question) between 1 and 300),
  status      text not null default 'draft' check (status in ('draft', 'open', 'closed')),
  opened_at   timestamptz,
  closed_at   timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists polls_status_idx on public.polls (status, opened_at desc);

drop trigger if exists polls_set_updated_at on public.polls;
create trigger polls_set_updated_at
  before update on public.polls
  for each row execute function public.set_updated_at();

create table if not exists public.poll_options (
  id        uuid primary key default gen_random_uuid(),
  poll_id   uuid not null references public.polls (id) on delete cascade,
  label     text not null check (char_length(label) between 1 and 150),
  position  integer not null default 0,
  unique (poll_id, id)
);

create index if not exists poll_options_poll_id_idx on public.poll_options (poll_id, position);

create table if not exists public.poll_votes (
  poll_id     uuid not null references public.polls (id) on delete cascade,
  option_id   uuid not null,
  user_id     uuid not null references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  -- One vote per person per poll.
  primary key (poll_id, user_id),
  -- The option must belong to the same poll.
  foreign key (poll_id, option_id) references public.poll_options (poll_id, id) on delete cascade
);

alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.poll_votes enable row level security;

revoke all on table public.polls, public.poll_options, public.poll_votes from anon, authenticated;
grant select on table public.polls, public.poll_options to anon, authenticated;
grant insert, update, delete on table public.polls, public.poll_options to authenticated;
grant select, delete on table public.poll_votes to authenticated;
grant insert (poll_id, option_id, user_id) on table public.poll_votes to authenticated;

drop policy if exists "Anyone can read published polls" on public.polls;
create policy "Anyone can read published polls"
  on public.polls for select
  to anon, authenticated
  using (status in ('open', 'closed') or (select public.is_admin()));

drop policy if exists "Admin manages polls" on public.polls;
create policy "Admin manages polls"
  on public.polls for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Anyone can read options of published polls" on public.poll_options;
create policy "Anyone can read options of published polls"
  on public.poll_options for select
  to anon, authenticated
  using (
    (select public.is_admin())
    or exists (select 1 from public.polls p where p.id = poll_id and p.status in ('open', 'closed'))
  );

drop policy if exists "Admin manages poll options" on public.poll_options;
create policy "Admin manages poll options"
  on public.poll_options for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Votes: people see only their own; totals come from get_poll_results().
drop policy if exists "Users read their own votes" on public.poll_votes;
create policy "Users read their own votes"
  on public.poll_votes for select
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "Users vote once in open polls" on public.poll_votes;
create policy "Users vote once in open polls"
  on public.poll_votes for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.polls p where p.id = poll_id and p.status = 'open')
  );

drop policy if exists "Admin deletes votes" on public.poll_votes;
create policy "Admin deletes votes"
  on public.poll_votes for delete
  to authenticated
  using ((select public.is_admin()));

-- Vote totals per option, for anyone (no voter identities are returned).
create or replace function public.get_poll_results(poll_ids uuid[])
returns table (poll_id uuid, option_id uuid, votes bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select o.poll_id, o.id, count(v.user_id)
  from public.poll_options o
  join public.polls p on p.id = o.poll_id
  left join public.poll_votes v on v.option_id = o.id and v.poll_id = o.poll_id
  where o.poll_id = any (poll_ids)
    and (p.status in ('open', 'closed') or public.is_admin())
  group by o.poll_id, o.id;
$$;

revoke execute on function public.get_poll_results(uuid[]) from public;
grant execute on function public.get_poll_results(uuid[]) to anon, authenticated;
