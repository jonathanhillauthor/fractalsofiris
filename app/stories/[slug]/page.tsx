import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StoryReader } from "@/components/reader/story-reader";
import { Skeleton } from "@/components/site/loading";
import { Page } from "@/components/site/page";
import { SetupNeeded } from "@/components/site/setup-needed";
import { lockedMessage } from "@/lib/access";
import { loadOrNull } from "@/lib/data/errors";
import { getLibrary, getStoryBySlug, getStoryText } from "@/lib/data/library";

export async function generateMetadata({ params }: PageProps<"/stories/[slug]">) {
  const { slug } = await params;
  const found = await loadOrNull(() => getStoryBySlug(slug));
  if (!found) return { title: "Story" };
  return { title: found.story.title, description: found.story.summary || undefined };
}

async function Story({ params }: { params: PageProps<"/stories/[slug]">["params"] }) {
  const { slug } = await params;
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

  return (
    <StoryReader
      story={story}
      html={story.canRead ? (html ?? "") : null}
      lockedMessage={story.canRead ? undefined : lockedMessage(story, levels, viewer)}
      signedIn={viewer.signedIn}
      previous={previous}
      next={next}
    />
  );
}

export default function StoryPage({ params }: PageProps<"/stories/[slug]">) {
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
        <Story params={params} />
      </Suspense>
    </Page>
  );
}
