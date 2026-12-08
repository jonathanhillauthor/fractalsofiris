import type { MapPlanet } from "./types";

// PLACEHOLDER: made-up planets so the map has something to pass to the future
// visualiser. Not the real Fractals of Iris worlds: replace them when the
// orbital map is designed (decision 0025 explains why they aren't in the
// database yet).
export const SAMPLE_PLANETS: MapPlanet[] = [
  { id: "placeholder-a", name: "Placeholder A", colour: "#7E57C2", symbol: "star", orbitRadius: 1, periodDays: 120, phaseDeg: 0 },
  { id: "placeholder-b", name: "Placeholder B", colour: "#2E9E6B", symbol: "leaf", orbitRadius: 1.8, periodDays: 300, phaseDeg: 140 },
  { id: "placeholder-c", name: "Placeholder C", colour: "#2B7BB9", symbol: "waves", orbitRadius: 2.9, periodDays: 680, phaseDeg: 250 },
  {
    id: "placeholder-c-moon",
    name: "Placeholder moon",
    colour: "#546E7A",
    symbol: "moon",
    orbitRadius: 0.3,
    periodDays: 28,
    phaseDeg: 90,
    parentId: "placeholder-c",
  },
];
