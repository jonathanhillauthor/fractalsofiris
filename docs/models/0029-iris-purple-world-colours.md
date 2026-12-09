# 0029: Iris and Shgoyar become the purple worlds

**Status:** Accepted
**Date:** 2026-12-09

## Context

Work order 5 made Iris dark blue and Voepoeph dark purple, with Zahnod light purple and Shgoyar light blue. The site's theme (and the iris flower logo) is purple, and Jonathan wants Iris, the home planet, to fit it, with Iris dark purple and Shgoyar the light purple world.

## Decision

- Swap the blue and purple pairs, which keeps the mirror pattern (inner worlds dark, outer worlds light, each pair sharing a hue):
  - Iris `#7B2FBF` (was `#1E4FD8`), Voepoeph `#1E4FD8` (was `#7B2FBF`)
  - Zahnod `#7CC4FF` (was `#C9A0FF`), Shgoyar `#C9A0FF` (was `#7CC4FF`)
- The other eight colours are unchanged.
- The database change is a new migration, `20261209200000_world_colours_purple_iris.sql`, matched by web address (slug) and touching only `color`. Its paste-in file is `supabase/world-colours-purple-iris.sql`. Work order 5's migration and paste-in file are left as they were.
- The planet icons for these four worlds were regenerated with their new ring and glow colours. Because the swap is within the same dark/pale group, each icon's colours are exactly the ones the other world of its pair had before.
- The orbital map (`jonathanhillauthor/fractal-orbital`) gets the same colours and icons.

## Alternatives considered

- **Only make Iris purple and leave the rest:** two dark purples and no blue among the inner worlds, which breaks the pairs.
- **Edit work order 5's migration:** it has already been run on the hosted database, so a change there would never reach it.

## Consequences

- The live colours are in the database, so the new frame colours appear only after `supabase/world-colours-purple-iris.sql` is run in the Supabase SQL editor (or the colours are changed on /admin). Until then the four icons show their new colours inside frames with the old ones.
- Contrast rules from 0028 still hold: the same twelve colours are in use, so the outline and ink limits apply to the same set.
