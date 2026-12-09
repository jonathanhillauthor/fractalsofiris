-- Iris becomes the dark purple world, so the home planet matches the site's
-- purple theme. The blue and purple pairs swap, which keeps the mirror pattern
-- (inner dark, outer light):
--   Iris     #1E4FD8 -> #7B2FBF   Voepoeph #7B2FBF -> #1E4FD8
--   Zahnod   #C9A0FF -> #7CC4FF   Shgoyar  #7CC4FF -> #C9A0FF
-- See decision 0029. Rows are matched by web address (slug). Only the colour
-- is touched. Safe to run twice: a world that already has the new colour isn't
-- updated.
with targets (slug, color) as (
  values
    ('iris',     '#7B2FBF'),
    ('voepoeph', '#1E4FD8'),
    ('zahnod',   '#7CC4FF'),
    ('shgoyar',  '#C9A0FF')
)
update public.worlds w
set color = t.color
from targets t
where w.slug = t.slug
  and w.color is distinct from t.color;
