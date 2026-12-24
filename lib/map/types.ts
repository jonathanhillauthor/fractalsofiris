// The Fractals Map's data shapes: what the future orbital visualiser will be
// given. See docs/fractals-map-integration.md and decision 0025.
// The planets are fictional (the Fractals of Iris worlds), not real astronomy.

export type MapPlanet = {
  /** Stable id, e.g. "iris-prime". */
  id: string;
  name: string;
  /** A hex colour such as "#1E4FD8" (often the matching world's colour). */
  colour: string;
  /** A symbol key from lib/worlds/symbols.ts, e.g. "planet-iris". Draw it with components/world/WorldSymbol.tsx. */
  symbol: string;
  /** Link to the existing worlds table (worlds.id), when the planet is a story world. */
  worldId?: string;
  /** Distance from what it orbits, in map units (the visualiser decides the scale). */
  orbitRadius: number;
  /** Days for one full orbit. */
  periodDays: number;
  /** Where on its orbit it is at time 0, in degrees (0–360). */
  phaseDeg: number;
  /** For moons: the id of the planet it orbits. Leave out for planets orbiting the centre. */
  parentId?: string;
};

/** Props the visualiser component receives from components/map/FractalsMapMount.tsx. */
export type FractalsMapProps = {
  planets: MapPlanet[];
  /** Days from the chosen epoch (day 0). */
  time: number;
  /** Called when the visualiser changes the time (e.g. dragging a planet or playing). */
  onTimeChange: (time: number) => void;
  /** Called when a planet is clicked or chosen with the keyboard. */
  onSelectPlanet?: (id: string) => void;
  /** True while the map is stretched over the whole page ("full screen" on iPhones). */
  expanded?: boolean;
  /** Called when the visualiser asks to be stretched over the page, or put back. */
  onExpand?: (on: boolean) => void;
};
