import data from "@/content/world-meetings.json";

export type Meeting = { slug: string; years: number[] };

/** The worlds that `slug` meets, in the order the map lists its pairs, each with its first meetings (map years). */
export function meetingsFor(slug: string): Meeting[] {
  return data.pairs
    .filter((p) => p.a === slug || p.b === slug)
    .map((p) => ({ slug: p.a === slug ? p.b : p.a, years: p.years }));
}

/** "Year 3.5", as the map shows it. */
export const yearLabel = (year: number) => `Year ${year.toFixed(1)}`;
