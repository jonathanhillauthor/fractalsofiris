import type { NextRequest } from "next/server";
import { DatabaseNotReadyError } from "@/lib/data/errors";
import { markOpened, NotSignedInError, saveAutoPosition } from "@/lib/reading/progress";
import { parseBeacon } from "@/lib/reading/validate";

// Receives the reader's automatic "where you left off" position while they
// read, and when they leave or close the tab (the browser sends it with
// navigator.sendBeacon or fetch keepalive, which still work while a page is
// closing). Also notes when a story was opened. Signed-in readers only; the
// database only lets them change their own rows.
export async function POST(request: NextRequest) {
  // Only accept posts from our own pages (the same check Next.js makes for
  // Server Actions: the Origin's host must be the host the request came to).
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host && URL.canParse(origin) && new URL(origin).host !== host) {
    return new Response(null, { status: 403 });
  }

  let body: unknown;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return new Response(null, { status: 400 });
  }
  const beacon = parseBeacon(body);
  if (!beacon) return new Response(null, { status: 400 });

  try {
    if (beacon.kind === "open") await markOpened(beacon.storyId);
    else await saveAutoPosition(beacon.storyId, beacon.position, beacon.promptPending);
    return new Response(null, { status: 204 });
  } catch (e) {
    if (e instanceof NotSignedInError) return new Response(null, { status: 401 });
    // The story_progress table isn't there yet (setup step not done).
    if (e instanceof DatabaseNotReadyError) return new Response(null, { status: 503 });
    // Most likely a story the reader can't read (row-level security said no).
    console.error("Saving reading progress failed:", (e as Error).message);
    return new Response(null, { status: 422 });
  }
}
