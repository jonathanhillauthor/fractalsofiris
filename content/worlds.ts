// Words on the world pages (/worlds/<slug>). Edit freely; no other code needs to change.
// One short blurb per world: where it sits in the Fractal System.
// The worlds that meet, and when, come from content/world-meetings.json
// (made by scripts/make-world-meetings.mjs from the Fractals Map's orbits).

export const WORLD_BLURBS: Record<string, string> = {
  iris: "The centermost planet, around which all other planets orbit.",
  voepoeph: "The closest planet to Iris, circling it on a perfect ring.",
  thoethue: "On the second ring out from Iris, which it shares with Ngruevm. The two travel in opposite directions.",
  ngruevm: "On the second ring out from Iris, which it shares with Thoethue, travelling the opposite way around.",
  zeiilesh: "Swings on an oval through the middle of the system, from the edge of Ngruevm's orbit out to the great circle of Wrul and Tashade.",
  wrul: "On the great circle in the middle of the system, which it shares with Tashade, travelling the opposite way around.",
  tashade: "On the great circle in the middle of the system, which it shares with Wrul, travelling the opposite way around.",
  chingiide: "Just beyond the great circle, its orbit reaching out toward Beshieth.",
  beshieth: "Between Chingiide and the outermost orbit, touching both.",
  thangaz: "On the outermost orbit, which it shares with the slower Zahnod.",
  zahnod: "On the outermost orbit, which it shares with the faster Thangaz.",
  shgoyar: "A wanderer on a long, tilted path that skims close to Iris, then swings out past every other planet.",
};

// Shown under "Planets it meets:" for worlds that meet nobody.
export const MEETS_NOBODY: Record<string, string> = {
  iris: "None. Iris stays at the centre while the others circle it.",
  shgoyar: "None. Its tilted path carries it above or below every other planet where their paths cross.",
};

export const WORLD_PAGE = {
  meetsHeading: "Planets it meets:",
  readStories: "Read stories",
  followOnMap: "Follow on map",
  nextMeetings: "Next three meetings",
};
