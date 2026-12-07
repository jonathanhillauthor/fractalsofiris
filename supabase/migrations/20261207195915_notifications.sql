-- Whole site v1, part 5: notifications (popup, bell and email).
-- Every signed-in account sees every notification; each person's "seen"
-- marks are kept in notification_reads. Emails are logged in email_log.
-- Safe to run more than once.

create table if not exists public.notifications (
  id               uuid primary key default gen_random_uuid(),
  kind             text not null check (kind in ('story', 'poll', 'announcement')),
  title            text not null check (char_length(title) between 1 and 200),
  body             text not null default '' check (char_length(body) <= 1000),
  -- A path on this site, e.g. /stories/the-first-door.
  link             text check (link is null or (link ~ '^/[^/]' and char_length(link) <= 300)),
  email_requested  boolean not null default false,
  created_at       timestamptz not null default now()
);

create index if not exists notifications_created_at_idx on public.notifications (created_at desc);

alter table public.notifications enable row level security;
revoke all on table public.notifications from anon, authenticated;
grant select, insert, delete on table public.notifications to authenticated;

drop policy if exists "Signed-in users read notifications" on public.notifications;
create policy "Signed-in users read notifications"
  on public.notifications for select
  to authenticated
  using (true);

drop policy if exists "Admin sends notifications" on public.notifications;
create policy "Admin sends notifications"
  on public.notifications for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admin deletes notifications" on public.notifications;
create policy "Admin deletes notifications"
  on public.notifications for delete
  to authenticated
  using ((select public.is_admin()));

create table if not exists public.notification_reads (
  notification_id  uuid not null references public.notifications (id) on delete cascade,
  user_id          uuid not null references auth.users (id) on delete cascade,
  read_at          timestamptz not null default now(),
  primary key (notification_id, user_id)
);

create index if not exists notification_reads_user_id_idx on public.notification_reads (user_id);

alter table public.notification_reads enable row level security;
revoke all on table public.notification_reads from anon, authenticated;
grant select on table public.notification_reads to authenticated;
grant insert (notification_id, user_id) on table public.notification_reads to authenticated;

drop policy if exists "Users read their own seen marks" on public.notification_reads;
create policy "Users read their own seen marks"
  on public.notification_reads for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users mark notifications seen" on public.notification_reads;
create policy "Users mark notifications seen"
  on public.notification_reads for insert
  to authenticated
  with check (user_id = (select auth.uid()));

-- What went out by email, so the author can check.
create table if not exists public.email_log (
  id               uuid primary key default gen_random_uuid(),
  notification_id  uuid references public.notifications (id) on delete set null,
  subject          text not null default '',
  status           text not null check (status in ('sent', 'partial', 'failed', 'skipped')),
  recipients       integer not null default 0,
  sent             integer not null default 0,
  error            text,
  created_at       timestamptz not null default now()
);

create index if not exists email_log_created_at_idx on public.email_log (created_at desc);

alter table public.email_log enable row level security;
revoke all on table public.email_log from anon, authenticated;
grant select, insert on table public.email_log to authenticated;

drop policy if exists "Admin reads email log" on public.email_log;
create policy "Admin reads email log"
  on public.email_log for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admin writes email log" on public.email_log;
create policy "Admin writes email log"
  on public.email_log for insert
  to authenticated
  with check ((select public.is_admin()));

-- Email addresses of everyone who wants notification emails (confirmed
-- accounts only). Emails live in auth.users, which the website can't read
-- directly, so only the admin may call this.
create or replace function public.get_email_recipients()
returns table (email text, unsubscribe_token uuid)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only the admin can list email recipients' using errcode = '42501';
  end if;
  return query
    select u.email::text, p.unsubscribe_token
    from public.profiles p
    join auth.users u on u.id = p.id
    where p.email_notifications
      and u.email is not null
      and u.email_confirmed_at is not null
    order by u.created_at;
end;
$$;

revoke execute on function public.get_email_recipients() from public, anon;
grant execute on function public.get_email_recipients() to authenticated;

-- The "turn off emails" link in every notification email calls this. The
-- token is secret and unique per person, so no sign-in is needed.
create or replace function public.unsubscribe_email(token uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  update public.profiles set email_notifications = false where unsubscribe_token = token;
  return found;
end;
$$;

revoke execute on function public.unsubscribe_email(uuid) from public;
grant execute on function public.unsubscribe_email(uuid) to anon, authenticated;
