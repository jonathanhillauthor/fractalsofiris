// Works out which worlds meet and the first three times each pair meets, from
// the Fractals Map's own orbit data, and writes content/world-meetings.json for
// the world pages (/worlds/<slug>).
//
// The map lives in its own repo (jonathanhillauthor/fractal-orbital). Run this
// again whenever its orbits or YEAR_LENGTH change:
//   node scripts/make-world-meetings.mjs ../fractal-orbital
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const orbital = resolve(process.argv[2] ?? "../fractal-orbital");
const { PAIRS, byNumber } = await import(pathToFileURL(`${orbital}/js/planets.js`).href);
const { findMeetings } = await import(pathToFileURL(`${orbital}/js/orbits.js`).href);

const COUNT = 3;
// Same settings as the map's panel (js/main.js), from year 0 (where the map starts).
const pairs = PAIRS.map((p) => {
  const found = [];
  for (let c = 0; c < 5 && found.length < COUNT; c++) {
    for (const m of findMeetings(byNumber(p.a), byNumber(p.b), c * 100, c * 100 + 100, { step: 0.003 })) {
      if (m.t > 1e-4 && found.length < COUNT) found.push(Math.round(m.t * 100) / 100);
    }
  }
  return { a: byNumber(p.a).slug, b: byNumber(p.b).slug, years: found };
});

const out = resolve(import.meta.dirname, "../content/world-meetings.json");
writeFileSync(out, `${JSON.stringify({ note: "Made by scripts/make-world-meetings.mjs from fractal-orbital. Years are map years from year 0.", pairs }, null, 2)}\n`);
console.log(pairs.map((p) => `${p.a}-${p.b}: ${p.years.join(", ")}`).join("\n"));
