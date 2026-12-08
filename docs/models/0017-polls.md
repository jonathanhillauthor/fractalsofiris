# 0017. Polls

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

Work order 3 Stage 8: Jonathan creates polls (2 to 6 answers, open now or draft), closes or deletes them; anyone with an account votes once; visitors see results and a prompt to sign in; results as bars with percentages; a /polls page and the newest open poll on Home; opening a poll can notify subscribers.

## Decision

- **Tables** `polls`, `poll_options`, `poll_votes` (decision 0011). One vote per person per poll is the table's primary key `(poll_id, user_id)`; row-level security only accepts a vote for yourself on an open poll. Votes can't be changed once cast (simple and fair; the admin could delete a vote in the database if ever needed).
- **Totals come from a database function** (`get_poll_results`), so nobody can see who voted for what; each person can only read their own vote (to show "Your vote").
- **Percentages are whole numbers that always add up to 100** (largest-remainder rounding, in `lib/polls.ts`, unit-tested).
- **Signed-in fans who haven't voted** see the choices first, with "See the results so far" folded away, so the bars don't sway their vote. Visitors and people who have voted see the bars.
- **States:** draft → open → closed, and a closed poll can be reopened. Only drafts are hidden from fans. Deleting removes the poll and its votes (with a confirmation).
- **Notify** is a tick box when creating an open poll or opening a draft, using the same notification helper as stories (popup + email, Stage 9).
- **Links:** /polls is linked from the home page's poll section and from a new footer (Story Library, Polls, Subscribe). The top bar keeps the three links the work order lists.
- **"Sign in to vote"** links to /login without returning to the poll afterwards: adding a "come back here" step would change the sign-in flow from work order 1, which this run must not do.

## Alternatives considered

- **Letting people change their vote:** friendlier, but needs an update policy and makes results move around; not asked for.
- **Showing results before voting:** simpler, but can bias the vote.
- **Polls in the top bar:** the work order's header has exactly three links; the footer keeps the bar uncluttered.

## Consequences

- A fan who signs in from a poll lands on the home page (which shows the newest open poll) rather than the exact poll.
