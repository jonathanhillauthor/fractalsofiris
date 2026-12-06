-- Fan accounts: profiles, roles, avatars.
-- One profile per Supabase auth user, created automatically on sign-up.

-------------------------------------------------------------------------------
-- 1. Profiles table
-------------------------------------------------------------------------------
create table public.profiles (
  id                uuid primary key references auth.users (id) on delete cascade,
  display_name      text check (char_length(display_name) between 1 and 50),
  -- Path of the picture inside the "avatars" bucket; must sit in the user's own folder.
  avatar_path       text check (avatar_path is null or avatar_path like id::text || '/%'),
  bio               text check (char_length(bio) <= 280),
  newsletter_opt_in boolean not null default false,
  role              text not null default 'fan' check (role in ('fan', 'author')),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

comment on table public.profiles is
  'One row per user. Only display_name and avatar_path are public (via get_public_profiles); everything else is private to the owner.';

alter table public.profiles enable row level security;

-- Table privileges: visitors (anon) get nothing. Signed-in users may read, and
-- may update only these four columns, so they can never change role, id or timestamps.
-- Rows are created by the sign-up trigger, never directly by users.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name, avatar_path, bio, newsletter_opt_in) on table public.profiles to authenticated;

-- Row-level security: each user sees and edits only their own row.
create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-------------------------------------------------------------------------------
-- 2. Keep updated_at current
-------------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-------------------------------------------------------------------------------
-- 3. Create a profile automatically on sign-up
-------------------------------------------------------------------------------
-- Uses the optional display name from the sign-up form (trimmed, max 50 chars).
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(left(btrim(new.raw_user_meta_data ->> 'display_name'), 50), '')
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Give any accounts created before this migration a profile too.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

-------------------------------------------------------------------------------
-- 4. Helpers for this and future access rules
-------------------------------------------------------------------------------
-- True when the current user's profile has role 'author'.
create function public.is_author()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'author'
  );
$$;

revoke execute on function public.is_author() from public;
grant execute on function public.is_author() to anon, authenticated;

-- Public "card" for other users (for polls, posts, etc.): display name and avatar only.
create function public.get_public_profiles(user_ids uuid[])
returns table (id uuid, display_name text, avatar_path text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.display_name, p.avatar_path
  from public.profiles p
  where p.id = any (user_ids);
$$;

revoke execute on function public.get_public_profiles(uuid[]) from public;
grant execute on function public.get_public_profiles(uuid[]) to anon, authenticated;

-------------------------------------------------------------------------------
-- 5. Avatar storage
-------------------------------------------------------------------------------
-- Public bucket (avatars are meant to be seen), images only, 2 MB max.
-- SVG is excluded on purpose: SVG files can contain scripts.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
);

-- Users may only touch files inside a folder named after their own user id,
-- e.g. avatars/<user-id>/avatar-123.png
create policy "Users can list their own avatar files"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users can upload their own avatar"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users can replace their own avatar"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users can delete their own avatar"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
