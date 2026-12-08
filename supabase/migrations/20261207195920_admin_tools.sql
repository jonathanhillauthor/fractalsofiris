-- Whole site v1, part 6: numbers for the admin dashboard.
-- Counting accounts needs to see every profile, which row-level security
-- normally prevents, so this runs with elevated rights but only for the admin.
-- Safe to run more than once.

create or replace function public.admin_stats()
returns table (
  accounts bigint,
  published_stories bigint,
  draft_stories bigint,
  unread_feedback bigint,
  open_polls bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only the admin can see site statistics' using errcode = '42501';
  end if;
  return query select
    (select count(*) from public.profiles),
    (select count(*) from public.stories where status = 'published'),
    (select count(*) from public.stories where status = 'draft'),
    (select count(*) from public.feedback where status = 'new'),
    (select count(*) from public.polls where status = 'open');
end;
$$;

revoke execute on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;
