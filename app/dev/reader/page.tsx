import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { StoryReader } from "@/components/reader/story-reader";
import { Page } from "@/components/site/page";
import { positionAt, type BlockInfo } from "@/lib/reading/position";
import { readerState } from "@/lib/reading/reader-state";
import { positionColumns } from "@/lib/reading/status";
import { prepareStoryText } from "@/lib/reading/story-text";

// DEVELOPMENT ONLY: the reader with made-up bookmark data, so bookmarks,
// jumping, the banner and the "move your bookmark?" questions can be checked
// without signing in. Saving fails here (nobody is signed in), which shows
// the error message. Returns 404 on the live site.
//   /dev/reader                  bookmark at paragraph 4, read on to 30: jumps to the bookmark
//   /dev/reader?ask=1            ...and asks "Move your bookmark?" first (as after closing the tab)
//   /dev/reader?mode=auto        no bookmark, jumps to where you left off
//   /dev/reader?mode=finished    a finished story: opens at the top
//   /dev/reader?from=start       opens at the top

const SENTENCES = [
  "The ship came down over the glass sea at dawn, and the light came with it.",
  "Iris watched from the lighthouse steps, counting the seconds between flashes.",
  "Nobody had landed here in a hundred years, not since the tide had learned to sing.",
  "She went down to meet it with her coat buttoned wrong and her heart going fast.",
  "The hull was warm to the touch, warmer than anything on this side of the water.",
];

const SAMPLE_HTML = Array.from({ length: 60 }, (_, i) =>
  i % 15 === 0
    ? `<h2>Part ${i / 15 + 1}</h2>`
    : i % 15 === 8
      ? "<hr>"
      : `<p>${i}. ${SENTENCES.map((s, j) => SENTENCES[(i + j) % SENTENCES.length] ?? s).join(" ")}</p>`,
).join("");

const STORY_ID = "00000000-0000-4000-8000-000000000000";

function sampleRow(mode: string, ask: boolean, blocks: BlockInfo[]) {
  const base = {
    user_id: "dev",
    story_id: STORY_ID,
    ...positionColumns("manual", mode === "auto" ? null : positionAt(4, blocks)),
    ...positionColumns("auto", positionAt(30, blocks)),
    saved_at: null,
    finished_at: mode === "finished" ? "2026-12-08T00:00:00Z" : null,
    last_opened_at: "2026-12-08T00:00:00Z",
    prompt_pending: ask,
  };
  return base;
}

async function Reader({ searchParams }: { searchParams: PageProps<"/dev/reader">["searchParams"] }) {
  // Sample data uses the current time, so render on each request.
  await connection();
  const query = await searchParams;
  const { blocks } = prepareStoryText(SAMPLE_HTML);
  const mode = typeof query.mode === "string" ? query.mode : "manual";
  const reading = readerState(STORY_ID, sampleRow(mode, query.ask === "1", blocks), blocks, {
    fromStart: query.from === "start",
  });
  return (
    <StoryReader
      story={{
        title: "The Glass Sea",
        summary: "A ship lands where nothing has landed for a hundred years.",
        word_count: 3400,
        status: "published",
        world: { slug: "chingiide", name: "Chingiide", color: "#FFE36B", symbol: "planet-chingiide" },
        storyline: { slug: "storyline-1", title: "Storyline 1" },
      }}
      html={SAMPLE_HTML}
      signedIn
      previous={{ slug: "a", title: "Prologue" }}
      next={{ slug: "b", title: "The Second Door" }}
      reading={reading}
    />
  );
}

export default function DevReaderPage({ searchParams }: PageProps<"/dev/reader">) {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <Page width="lg">
      <Suspense fallback={null}>
        <Reader searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}
