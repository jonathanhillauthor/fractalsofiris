"use client";

import { useEffect, useRef } from "react";
import type { FractalsMapProps } from "@/lib/map/types";

// The orbital map lives in its own repo (jonathanhillauthor/fractal-orbital),
// deployed on Vercel, and is shown here in an iframe (its docs/embedding.md).
// It has its own play button and time bar, and its "Read stories" buttons
// open the Story Library in this window. Add options to the address to
// change how it opens, e.g. "&planet=iris" or "&year=3".
const ORBITAL_ORIGIN = "https://fractal-orbital.vercel.app";

// /map?planet=<slug> (the "Follow on map" button on world pages) opens the
// map with that world selected, like the map's own ?planet= option.
// This component only runs in the browser (ssr: false), so it can read the
// address directly.
function orbitalUrl() {
  const options = new URLSearchParams({
    embed: "1",
    // This page can stretch the map over itself (see onExpand below).
    expand: "1",
    // The map's links come back to the address the reader is on, so they stay signed in.
    site: window.location.origin,
  });
  const planet = new URLSearchParams(window.location.search).get("planet");
  if (planet && /^[a-z0-9-]+$/i.test(planet)) options.set("planet", planet.toLowerCase());
  return `${ORBITAL_ORIGIN}/?${options}`;
}

// Of FractalsMapProps, it only uses the expanding ones so far.
//
// iPhones don't let a web page go full screen. There, the map's full screen
// button sends this page an "expand" message instead, the page stretches the
// map over everything (FractalsMapMount), and then tells the map it's done so
// its button turns into a close button. Other browsers go truly full screen
// and never send it.
export default function FractalsMap({ expanded, onExpand }: FractalsMapProps) {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== ORBITAL_ORIGIN || e.source !== frame.current?.contentWindow) return;
      if (e.data?.source === "fractal-orbital" && e.data.type === "expand") onExpand?.(e.data.data?.on === true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [onExpand]);

  const answered = useRef(false);
  useEffect(() => {
    // Nothing to say until the map has asked once.
    if (!expanded && !answered.current) return;
    answered.current = true;
    frame.current?.contentWindow?.postMessage({ target: "fractal-orbital", expanded: !!expanded }, ORBITAL_ORIGIN);
  }, [expanded]);

  return (
    <iframe
      ref={frame}
      src={orbitalUrl()}
      title="Map of the Fractal System"
      className="absolute inset-0 size-full border-0"
      allow="fullscreen"
    />
  );
}
