# Work Order: Fan accounts

## Goal

Fans can create an account, sign in, and manage a profile. My own account is marked as the author, so later features (libraries, access levels, polls, the author area) can tell who's who.

## Details / requirements

### Sign-in
- Email + password sign-up and sign-in, with email confirmation required.
- Email magic-link sign-in as an alternative on the same login page.
- "Forgot password" reset flow.
- Sign out.
- Session refresh through `proxy.ts` (Next 16's name for middleware), following Supabase's current @supabase/ssr guide for Next.js. Remember `cacheComponents` is on: anything reading the current user must sit inside `<Suspense>`.
- Tell me exactly which Supabase dashboard settings to change (Site URL, redirect URLs for http://localhost:3000 and our vercel.app domain, email confirmation). Don't guess values you can't see.

### Profiles
- A `profiles` table linked one-to-one with Supabase auth users, created automatically on sign-up (database trigger).
- Fields: display name, avatar picture, short bio (about 280 characters max), newsletter opt-in (default off; store only, no emails sent yet), role (`fan` or `author`, default `fan`), created/updated timestamps.
- Row-level security: fans can read and edit only their own profile and can never change their own role. Display name and avatar may be publicly readable (needed later for polls and posts); everything else stays private.
- A reusable `is_author()` database helper for future access rules.

### Avatars
- A Supabase storage bucket for avatars. Each user can upload or replace files only in their own folder.
- Images only, 2 MB max.

### Pages (plain, functional styling; Material 3 comes later)
- `/signup`, `/login` (password + magic link), `/forgot-password`, the auth callback/confirm route the current docs use, and `/account` (edit profile, upload avatar, newsletter toggle, sign out).
- A minimal header showing "Sign in" or the signed-in display name.

### Database changes
- Use Supabase CLI migrations in `supabase/migrations`, committed to Git, so the database setup can be rebuilt. Walk me through `supabase login` and `supabase link`. I'll type my database password myself: never ask me to paste it into chat or a file.

### Cleanup
- Remove the temporary `app/supabase-test` page and its mention in CLAUDE.md.

## References
- Decision records in `..\docs\models`, especially 0002, 0005 and 0006.

## Done when
- [ ] I can sign up with email + password, confirm by email, and sign in.
- [ ] I can sign in with a magic link.
- [ ] Password reset works.
- [ ] A profile row is created automatically on sign-up.
- [ ] I can edit display name, bio and newsletter opt-in, and upload an avatar, on /account.
- [ ] A second test account can't read or edit my profile's private fields, and can't change its own role.
- [ ] My account is set to `author` (give me the one SQL command to run).
- [ ] It works on localhost and on the live Vercel site after pushing.
- [ ] The supabase-test page is removed.
- [ ] New decision records are written (e.g. migrations via the Supabase CLI, the profile/role model, avatar storage).

## Notes
- Supabase's built-in email sender is rate-limited and only suitable for testing. Add a note in the decision records that we need a custom email provider (SMTP) before public launch.
- Explain each step in plain language. I'm new to this.
