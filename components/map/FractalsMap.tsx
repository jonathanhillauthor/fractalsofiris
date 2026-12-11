"use client";

import type { FractalsMapProps } from "@/lib/map/types";

// The orbital map lives in its own repo (jonathanhillauthor/fractal-orbital),
// deployed on Vercel, and is shown here in an iframe (its docs/embedding.md).
// It has its own play button and time bar, and its "Read stories" buttons
// open the Story Library in this window. Add options to the address to
// change how it opens, e.g. "&planet=iris" or "&year=3".
const ORBITAL_URL = "https://fractal-orbital.vercel.app/?embed=1";

// /map?planet=<slug> (the "Follow on map" button on world pages) opens the
// map with that world selected, like the map's own ?planet= option.
// This component only runs in the browser (ssr: false), so it can read the
// address directly.
function orbitalUrl() {
  const planet = new URLSearchParams(window.location.search).get("planet");
  return planet && /^[a-z0-9-]+$/i.test(planet) ? `${ORBITAL_URL}&planet=${planet.toLowerCase()}` : ORBITAL_URL;
}

// It takes FractalsMapProps (the mount passes them) but uses none of them yet.
export default function FractalsMap({}: FractalsMapProps) {
  return (
    <iframe
      src={orbitalUrl()}
      title="Map of the Fractal System"
      className="absolute inset-0 size-full border-0"
      allow="fullscreen"
    />
  );
}
