// The twelve worlds as first set up (work order 5): names, web addresses,
// colours and planet icons, in order. The live values are in the database
// (worlds table, editable on /admin); this list is only used for
//   - the redirects from the old /library/world-N addresses (next.config.ts),
//   - sample data on the development preview pages,
//   - tests.
// It must match the seed and the migrations in supabase/migrations (the colours
// as of 20261209200000_world_colours_purple_iris.sql).
// No imports here: next.config.ts loads this file.

export type DefaultWorld = {
  position: number;
  name: string;
  slug: string;
  color: string;
  symbol: string;
};

const LIST: [name: string, color: string][] = [
  ["Iris", "#7B2FBF"],
  ["Voepoeph", "#1E4FD8"],
  ["Thoethue", "#C62839"],
  ["Ngruevm", "#D2600F"],
  ["Zeiilesh", "#B8930A"],
  ["Wrul", "#1F8A4C"],
  ["Tashade", "#8BE0A4"],
  ["Chingiide", "#FFE36B"],
  ["Beshieth", "#FFB570"],
  ["Thangaz", "#FF8A8A"],
  ["Zahnod", "#7CC4FF"],
  ["Shgoyar", "#C9A0FF"],
];

export const DEFAULT_WORLDS: DefaultWorld[] = LIST.map(([name, color], i) => ({
  position: i + 1,
  name,
  slug: name.toLowerCase(),
  color,
  symbol: `planet-${name.toLowerCase()}`,
}));

/**
 * Permanent redirects from the placeholder addresses (/library/world-1 …
 * /library/world-12, plus any storyline after them) to the real ones.
 */
export function oldWorldRedirects() {
  return DEFAULT_WORLDS.map((world) => ({
    source: `/library/world-${world.position}/:rest*`,
    destination: `/library/${world.slug}/:rest*`,
    permanent: true,
  }));
}
