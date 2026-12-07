# Final report: Whole site, version 1

**Work order:** [2026-12-07-whole-site-v1.md](../instructions/2026-12-07-whole-site-v1.md)
**Branch:** `whole-site-v1` (12 commits, one per stage). **Not pushed, not merged, not deployed.** The hosted Supabase project was **not changed**.
**Detailed log:** [progress log](2026-12-07-whole-site-v1-progress.md)

All 11 stages are done. Every stage ended with lint, type check, tests (71 passing) and a production build, all passing, then a commit.

**The most important thing to know:** your live Supabase database doesn't have the new tables yet (I wasn't allowed to change it). Until you do setup step 1 below, most pages show a friendly "This part of the site isn't set up yet" message. That's expected.

---

## 1. What works, page by page

**Everyone**
- **Every page:**
  - The new Material 3 look, in light and dark. It follows your computer's setting until you click the theme button, then remembers your choice, with no flash of the wrong colours.
  - A header with Home / Story Library / Subscribe. On phones these move into a slide-out menu.
  - A footer with Story Library / Polls / Subscribe.
- **`/` Home:**
  - Name, tagline and buttons.
  - Featured excerpts in their world's frame.
  - "What we do".
  - The latest story.
  - The newest open poll.
  - A "Join free" card for visitors.
  - Sections with nothing to show hide themselves.
- **`/library`:**
  - The 12 worlds in a bar. Worlds with no stories yet are dimmed and marked "Coming soon".
  - While only one storyline has stories, its stories show straight away, with no extra click.
- **`/library/world-1`** and **`/library/world-1/storyline-1`:** a world's storylines, and a storyline's stories in order.
- **`/stories/…`, the reader:**
  - Comfortable reading text, a reading-progress bar, and previous/next links.
  - **Locked stories** are greyed out with "Sign in with a free account to read this story." Their text is never sent to someone without access; the database itself refuses.
- **`/subscribe`:**
  - A Free card (Join free, or "You're subscribed" when signed in) and a Paid "Coming soon" card.
  - The Paid card has a "What would you like to see in the paid version?" button that opens a feedback form.
- **`/polls`:**
  - Open polls first.
  - Fans with an account vote once. Visitors see the results and "Sign in or join free to vote".
  - Results show as bars with percentages that add up to 100.
- **Notifications** (signed-in fans):
  - A "What's new" popup when something new has arrived since their last visit.
  - A bell with a red count.
  - Emails, once Resend is set up.
- **`/account`:** everything from work order 1, now restyled, plus a new "Email me about new stories and polls" setting.
- **`/unsubscribe`:** the "turn off emails" link in every email. Mail apps' own "Unsubscribe" button (for example in Gmail) is supported too.
- **Sign up, sign in (password or magic link), forgot password and sign out:** they look new, but the logic is unchanged.

**You (admin)** at `/admin`. Everyone else gets "Page not found":
- **Dashboard:** counts of accounts, published stories, drafts, unread feedback and open polls.
- **Stories:**
  - Create a story by pasting text or importing a **.docx or .pdf**.
  - Edit it in a simple editor (headings, bold, italic, quotes, scene breaks).
  - Preview it exactly as readers see it.
  - **Publish** as "Everyone" or "Free account", with a "Notify subscribers" tick box.
  - Unpublish, reorder or delete (with a confirmation).
- **Storylines:** add, rename, reorder and remove.
- **Worlds:** name, colour, symbol and description for each of the 12.
- **Home excerpts:** choose passages for the home page, reorder them, and show or hide them.
- **Polls:**
  - Create one with 2 to 6 answers, opened now or saved as a draft, with an optional notify tick box.
  - Open a draft, close, reopen or delete.
- **Notifications:**
  - Send an announcement.
  - See everything that was sent, and whether the emails went out (the email log).
- **Feedback:** messages from the Subscribe page. Mark them read or unread, archive or delete.

## 2. What's not done or not tested

- **The database changes were tested in PGlite, not on a local Supabase, and not on your real database.**
  - PGlite is a real PostgreSQL database that runs inside the tests, with stand-ins for Supabase's sign-in parts.
  - A local Supabase needs Docker, which isn't on this computer.
  - 23 database tests act as a visitor, a fan and the admin. They check, for example, that locked text is never returned, that you can only vote once, that feedback stays private, and that the combined SQL file runs safely twice on a database like yours.
  - Still, the first real run will be yours (setup step 1).
- **Nothing was tried while signed in as the admin or as a fan,** and nothing with real stories, polls or notifications.
  - I couldn't sign in unattended, and the new tables don't exist on your database yet.
  - Instead, I checked the design with sample data on a development-only page (`/dev/preview`) and checked the access rules with the database tests.
  - Please do the test script in setup step 4.
- **No real email was sent** (there's no Resend key yet). Sending is covered by tests that fake Resend, including "no key" (skipped cleanly), batches of 100, and partial failures.
- **Work order 1's email tests** (magic link on the live site, password reset email) are still on your list from before. They were waiting on Supabase's email limit.
- **Placeholders to replace:**
  - The logo: `components/site/logo.tsx` explains how.
  - The tagline and "What we do": `content/home.ts`.
  - The world names, colours and descriptions: you edit these on `/admin/worlds`.
- **Paid plans** are only a "Coming soon" card, as the work order asked.
- After signing in from a poll's "Sign in" link, you land on the home page rather than back at the poll. Adding "come back here" would have meant changing work order 1's sign-in, which this run wasn't allowed to do.

## 3. Setup steps for you, in order

### Step 1: Add the new tables to your database

1. Open <https://supabase.com/dashboard>, choose your Fractals of Iris project, and click **SQL Editor** in the left menu.
2. Click **+ New query**.
3. On your computer, open `supabase\whole-site-v1-all.sql` from the project folder in VS Code. Select everything (Ctrl+A), copy it (Ctrl+C), paste it into the SQL editor (Ctrl+V), and click **Run**.
4. You should see "Success. No rows returned". It's safe to run again if you're unsure; it won't duplicate anything.

### Step 2: Make yourself the admin

In the SQL editor, start a **new query**. Paste this line, put **your sign-in email** between the quotes, and click **Run**:

```sql
update public.profiles set role = 'author' where id = (select id from auth.users where email = 'YOUR-EMAIL-HERE');
```

It should say "1 row affected". Sign out and back in on the site, and "Admin" appears in your avatar menu.

### Step 3: Emails (optional; the site works without them)

1. Create a free account at <https://resend.com>. Then go to **API Keys → Create API Key** (choose "Sending access") and copy the key, which starts with `re_`.
2. In VS Code, open `.env.local` and add these three lines. Don't put the key anywhere else, and never commit it.
   ```
   RESEND_API_KEY=re_your_key_here
   EMAIL_FROM=Fractals of Iris <onboarding@resend.dev>
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
3. In Vercel, open your project, then **Settings → Environment Variables**. Add the same three for **Production** and **Preview**, but set `NEXT_PUBLIC_SITE_URL` to your live address, for example `https://fractalsofiris.vercel.app` (no slash at the end).
4. **Important:** until you **verify a domain** in Resend (**Domains → Add Domain**, which needs your own domain name), Resend only delivers to **your own email address**. Emails to fans will fail, and the email log will say so. Once a domain is verified, change `EMAIL_FROM` to an address on it, for example `Fractals of Iris <news@yourdomain.com>`.
5. **Free plan limits** (checked on Resend's pricing page on 2026-12-07): **100 emails a day** and **3,000 a month**, with up to 3 domains. Every fan who gets an email counts as one, so with more than 100 fans, one announcement would hit the daily limit. The email log would show "Partly sent".

### Step 4: Run the site on your computer and try it

In PowerShell:

```powershell
cd C:\Users\batjo\dev\fractalsofiris
git switch whole-site-v1
npm install
npm run dev
```

Then open <http://localhost:3000> and try this short test script:

1. **Sign in** as yourself, then open **Admin** from the avatar menu.
2. **Stories → New story.**
   - Pick "Storyline 1", give it a title, and **import a .docx**.
   - Check the text in the editor and click **Save**.
   - Click **Preview**.
3. **Publish** it with "Who can read it: **Free account**" and "Notify subscribers" ticked.
4. **Sign out.** Go to **Story Library**: the story is greyed out and locked. Open it: you see only the title, the summary and "Sign in…".
5. Sign in again. **Admin → Polls**: create a poll with 2 or 3 answers, open it, and tick notify.
6. Go to **`/polls`** and **vote**. You now see the bars and "Your vote".
7. To **see the popup** as a fan, use a second account (for example sign up in a private browser window with another email address).
   - Reload: the "What's new" popup lists the story and the poll. Close it, and the bell's count disappears.
   - Your own notifications don't pop up for you, because you wrote them.
8. **Admin → Notifications**: your two notifications are listed. Without a Resend key they say "Skipped (email not set up)".
9. On **`/subscribe`**, send a message with the feedback button. It appears in **Admin → Feedback**.

Press **Ctrl+C** in PowerShell to stop the site.

### Step 5: Review and publish

1. **Look at the changes** on GitHub. Pushing only uploads the branch; it doesn't deploy production:
   ```powershell
   git push -u origin whole-site-v1
   ```
   Then open <https://github.com/jonathanhillauthor/fractalsofiris>, click **Compare & pull request**, and read through. Vercel also builds a **preview** site for the branch (its link appears on the pull request). For that preview to work, set the environment variables for "Preview" in step 3.
2. **Do step 1 before merging.** The live site needs the new tables, or its pages will show "not set up yet".
3. **Merging to `main` deploys to your live site automatically.** When you're happy, click **Merge pull request** on GitHub.

## 4. Decisions made

- [0009](../models/0009-material-3-with-tailwind-tokens.md): Material 3 built with Tailwind and M3 colour tokens and our own components, not a component library.
- [0010](../models/0010-docs-inside-repo.md): Docs live in the repository's `docs/` folder (supersedes 0008).
- [0011](../models/0011-whole-site-data-model.md): The data model is worlds → storylines → stories, with access levels stored as data; "author" is the admin.
- [0012](../models/0012-story-text-in-database.md): Story text is stored in the database, protected by row-level security, instead of storage files (supersedes 0005 for story text).
- [0013](../models/0013-testing-database-with-pglite.md): Migrations and security rules are tested with PGlite because there's no Docker.
- [0014](../models/0014-admin-and-story-editing.md): The admin guard is checked in four places; .docx/.pdf import uses mammoth and unpdf; the editor is Tiptap; story text is sanitised.
- [0015](../models/0015-home-page.md): Home text lives in a content file; excerpts are chosen on /admin; the latest story is shown automatically.
- [0016](../models/0016-subscribe-and-feedback.md): Subscription tiers come from one list in code; feedback is stored in the database with a honeypot against spam.
- [0017](../models/0017-polls.md): Polls allow one vote per person (enforced by the database); totals come without names; fans who haven't voted see the choices before the results.
- [0018](../models/0018-notifications-and-email.md): A popup plus a bell; Resend is called with plain `fetch` in batches of 100; sending is skipped cleanly without a key; unsubscribe needs one click.
- [0019](../models/0019-quality-checks-and-dev-preview.md): Lighthouse is a dev-only tool (accessibility scored 100); `/dev/preview` is kept for development only.

## 5. Suggested next work order

1. **Go live with this version:** do steps 1 to 5 above, import the first real stories, set the world names and colours, and replace the placeholder logo and home text. Check the live site's magic-link and password-reset emails (still pending from work order 1).
2. **Email domain:** verify a domain in Resend so fans actually receive emails, and consider using the same domain for Supabase's sign-in emails (custom SMTP), which also lifts Supabase's low email limit.
3. **Paid membership:**
   - A payment provider (for example Stripe) and paid plans stored in the database next to the access levels.
   - A "Members" access level for stories.
   - Moving the Subscribe tiers from code into the database.
4. **Small improvements noticed along the way:**
   - Return to the same page after signing in.
   - Let the admin edit the home tagline and "What we do" on /admin.
   - Simple read statistics per story.
   - Fan posts and the AI-voice audiobook, from the planned list.
