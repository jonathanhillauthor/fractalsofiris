-- Work order 5: the twelve worlds get their real names, web addresses (slugs),
-- colours and carved planet icons. See decision 0027.
--
-- Rows are matched by ORDER (position, then creation time), not by name: the
-- first world becomes Iris, the second Voepoeph, ... the twelfth Shgoyar, even
-- if a name was already changed on /admin. Only name, slug, color and symbol
-- are touched; descriptions, storylines and stories stay as they are.
--
-- Safe to run twice: a world that already has the right values isn't updated.
-- No constraint changes are needed: the symbol check (^[a-z][a-z-]{0,30}$)
-- already allows the planet-* keys.

-- Say which worlds had a name other than "World N" (shown as notices).
do $$
declare
  renamed record;
begin
  for renamed in
    with targets (n, name) as (
      values (1, 'Iris'), (2, 'Voepoeph'), (3, 'Thoethue'), (4, 'Ngruevm'), (5, 'Zeiilesh'), (6, 'Wrul'),
             (7, 'Tashade'), (8, 'Chingiide'), (9, 'Beshieth'), (10, 'Thangaz'), (11, 'Zahnod'), (12, 'Shgoyar')
    ),
    ranked as (
      select w.name, row_number() over (order by w.position, w.created_at, w.id) as n from public.worlds w
    )
    select r.n, r.name as old_name, t.name as new_name
    from ranked r join targets t on t.n = r.n
    where r.name !~ '^World [0-9]+$' and r.name <> t.name
  loop
    raise notice 'World % was called "%", not "World %"; it is now "%".', renamed.n, renamed.old_name, renamed.n, renamed.new_name;
  end loop;
end
$$;

-- Step 1: move the old web addresses out of the way, so that swapping two
-- worlds' addresses can't clash with the "slugs are unique" rule mid-update.
with targets (n, slug) as (
  values (1, 'iris'), (2, 'voepoeph'), (3, 'thoethue'), (4, 'ngruevm'), (5, 'zeiilesh'), (6, 'wrul'),
         (7, 'tashade'), (8, 'chingiide'), (9, 'beshieth'), (10, 'thangaz'), (11, 'zahnod'), (12, 'shgoyar')
),
ranked as (
  select w.id, row_number() over (order by w.position, w.created_at, w.id) as n from public.worlds w
)
update public.worlds w
set slug = 'renaming-' || replace(w.id::text, '-', '')
from ranked r
join targets t on t.n = r.n
where w.id = r.id
  and w.slug <> t.slug;

-- Step 2: the real names, addresses, colours and icons.
with targets (n, name, slug, color, symbol) as (
  values
    (1,  'Iris',      'iris',      '#1E4FD8', 'planet-iris'),
    (2,  'Voepoeph',  'voepoeph',  '#7B2FBF', 'planet-voepoeph'),
    (3,  'Thoethue',  'thoethue',  '#C62839', 'planet-thoethue'),
    (4,  'Ngruevm',   'ngruevm',   '#D2600F', 'planet-ngruevm'),
    (5,  'Zeiilesh',  'zeiilesh',  '#B8930A', 'planet-zeiilesh'),
    (6,  'Wrul',      'wrul',      '#1F8A4C', 'planet-wrul'),
    (7,  'Tashade',   'tashade',   '#8BE0A4', 'planet-tashade'),
    (8,  'Chingiide', 'chingiide', '#FFE36B', 'planet-chingiide'),
    (9,  'Beshieth',  'beshieth',  '#FFB570', 'planet-beshieth'),
    (10, 'Thangaz',   'thangaz',   '#FF8A8A', 'planet-thangaz'),
    (11, 'Zahnod',    'zahnod',    '#C9A0FF', 'planet-zahnod'),
    (12, 'Shgoyar',   'shgoyar',   '#7CC4FF', 'planet-shgoyar')
),
ranked as (
  select w.id, row_number() over (order by w.position, w.created_at, w.id) as n from public.worlds w
)
update public.worlds w
set name = t.name, slug = t.slug, color = t.color, symbol = t.symbol
from ranked r
join targets t on t.n = r.n
where w.id = r.id
  and (w.name, w.slug, w.color, w.symbol) is distinct from (t.name, t.slug, t.color, t.symbol);
