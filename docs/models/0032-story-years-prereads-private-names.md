# 0032. Story years, suggested pre-reads, and private account names

- **Status:** Accepted
- **Date:** 2026-12-24

## Context

Jonathan wanted to say when each story takes place and which stories are best read first. He also wanted account names to be private: the form said "shown publicly", though the site never showed them.

## Decision

- **Year:** one optional number per story (`stories.year`, decimals allowed), on the Fractals Map's calendar. Shown as "Year 12" on story cards and the story page. A single year, not a range: no story is expected to last longer.
- **Pre-reads:** a `story_prereads` table linking a story to the stories suggested before it, from any storyline. They're suggestions and never lock a story. Shown only on the story's own page, not on cards.
- A pre-read counts as read when the reader pressed "Finish reading" (`story_progress.finished_at`). Unread: greyed-out check, normal words. Read: clear check, greyed-out words. Visitors see the list without checks.
- Drafts can be chosen as pre-reads; readers see them once they're published.
- **Names:** the label is "Account name (only visible to you and the author)". `get_public_profiles`, which gave any account's name to anyone who had its id, now answers only the owner and the author. The feedback inbox shows the sender's name next to their email.

## Alternatives considered

- **A list of story ids on the story row:** no table needed, but deleted stories would leave dead ids behind.

## Consequences

- Needs `supabase/story-year-and-prereads.sql` to be run. Until then the site works as before and the admin forms say what to run.
- Public fan posts, if they come, need their own way to show a name.
