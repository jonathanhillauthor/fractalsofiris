-- Whole site v1, part 3: feedback from the Subscribe page ("What would you
-- like to see in the paid version?"). Anyone may send; only the author reads.
-- Safe to run more than once.

create table if not exists public.feedback (
  id          uuid primary key default gen_random_uuid(),
  -- Set automatically for signed-in senders; null for visitors.
  user_id     uuid references auth.users (id) on delete set null,
  -- Optional for visitors; filled from the account for signed-in senders.
  email       text check (email is null or (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  topic       text not null default 'paid' check (topic ~ '^[a-z][a-z0-9_]{0,30}$'),
  message     text not null check (char_length(btrim(message)) between 1 and 2000),
  status      text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at  timestamptz not null default now()
);

create index if not exists feedback_status_idx on public.feedback (status, created_at desc);

alter table public.feedback enable row level security;
revoke all on table public.feedback from anon, authenticated;
grant insert (user_id, email, topic, message) on table public.feedback to anon, authenticated;
grant select, delete on table public.feedback to authenticated;
grant update (status) on table public.feedback to authenticated;

-- Visitors can't claim to be someone; signed-in users can only attach themselves.
drop policy if exists "Anyone can send feedback" on public.feedback;
create policy "Anyone can send feedback"
  on public.feedback for insert
  to anon, authenticated
  with check (
    status = 'new'
    and (user_id is null or user_id = (select auth.uid()))
  );

drop policy if exists "Admin reads feedback" on public.feedback;
create policy "Admin reads feedback"
  on public.feedback for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admin updates feedback" on public.feedback;
create policy "Admin updates feedback"
  on public.feedback for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admin deletes feedback" on public.feedback;
create policy "Admin deletes feedback"
  on public.feedback for delete
  to authenticated
  using ((select public.is_admin()));
