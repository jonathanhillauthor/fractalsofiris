import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StoryReader } from "@/components/reader/story-reader";
import { Skeleton } from "@/components/site/loading";
import { Page } from "@/components/site/page";
import { SetupNeeded } from "@/components/site/setup-needed";
import { lockedMessage } from "@/lib/access";
import { loadOrNull } from "@/lib/data/errors";
import { getLibrary, getPrereads, getStoryBySlug, getStoryText } from "@/lib/data/library";
import { getCardStatuses } from "@/lib/reading/cards";
import { getStoryProgress } from "@/lib/reading/progress";
import { readerState } from "@/lib/reading/reader-state";
import { prepareStoryText } from "@/lib/reading/story-text";

export async function generateMetadata({ params }: PageProps<"/stories/[slug]">) {
  const { slug } = await params;
  const found = await loadOrNull(() => getStoryBySlug(slug));
  if (!found) return { title: "Story" };
  return { title: found.story.title, description: found.story.summary || undefined };
}

async function Story({
  params,
  searchParams,
}: {
  params: PageProps<"/stories/[slug]">["params"];
  searchParams: PageProps<"/stories/[slug]">["searchParams"];
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  // null here means the database tables don't exist yet.
  if (!(await loadOrNull(getLibrary))) {
    return (
      <>
        <h1 className="mb-6 type-headline-large">Story</h1>
        <SetupNeeded />
      </>
    );
  }
  const found = await getStoryBySlug(slug);
  if (!found) notFound();

  const { story, previous, next, viewer, levels } = found;
  // Only ask for the text when allowed. Even if we asked, the database's
  // row-level security would return nothing for a locked story.
  const html = story.canRead ? await getStoryText(story.id) : null;

  // Suggested pre-reads, with a check for the ones this reader has finished.
  const suggested = await getPrereads(story.id);
  const statuses = suggested.length > 0 ? await getCardStatuses(suggested.map((s) => s.id)) : null;
  const prereads = suggested.map(({ id, slug, title }) => ({
    id,
    slug,
    title,
    read: statuses ? !!statuses.get(id)?.finished : null,
  }));

  // Bookmarks and progress, for signed-in readers only. Null (features
  // hidden) for visitors, or if the story_progress table isn't set up yet.
  let reading = null;
  if (html !== null && viewer.signedIn) {
    const progress = await loadOrNull(async () => ({ row: await getStoryProgress(story.id) }));
    if (progress) {
      reading = {
        ...readerState(story.id, progress.row, prepareStoryText(html).blocks, {
          // ?from=start opens at the top, ignoring the bookmark.
          fromStart: query.from === "start",
        }),
        // New on every server render: each fresh open is a new reading visit.
        visitId: crypto.randomUUID(),
      };
    }
  }

  return (
    <StoryReader
      story={story}
      html={story.canRead ? (html ?? "") : null}
      lockedMessage={story.canRead ? undefined : lockedMessage(story, levels, viewer)}
      signedIn={viewer.signedIn}
      previous={previous}
      next={next}
      prereads={prereads}
      reading={reading}
    />
  );
}

export default function StoryPage({ params, searchParams }: PageProps<"/stories/[slug]">) {
  return (
    <Page width="lg">
      <Suspense
        fallback={
          <div className="mx-auto flex max-w-3xl flex-col gap-6" role="status">
            <span className="sr-only">Loading the story…</span>
            <Skeleton className="h-56 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        }
      >
        <Story params={params} searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}
