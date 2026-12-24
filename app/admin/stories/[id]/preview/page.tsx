import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StoryReader } from "@/components/reader/story-reader";
import { LoadingCards } from "@/components/site/loading";
import { Notice } from "@/components/site/page";
import { SetupNeeded } from "@/components/site/setup-needed";
import { LinkButton } from "@/components/ui/button";
import { getStoryForEdit } from "@/lib/data/admin";
import { loadOrNull } from "@/lib/data/errors";
import { getLibrary, getPrereads } from "@/lib/data/library";

export const metadata = { title: "Preview" };

// Shows the story exactly as readers will see it, before publishing.
async function Preview({ params }: { params: PageProps<"/admin/stories/[id]/preview">["params"] }) {
  const { id } = await params;
  const library = await loadOrNull(getLibrary);
  if (!library) return <SetupNeeded />;
  const found = await getStoryForEdit(id);
  if (!found) notFound();
  const story = library.stories.find((s) => s.id === id);
  const card = story && library.toCard(story);
  if (!card) notFound();

  // As a reader sees them: published ones only, none read yet.
  const prereads = (await getPrereads(id)).map(({ id, slug, title }) => ({ id, slug, title, read: false }));

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <LinkButton href={`/admin/stories/${id}`} variant="text" icon={<ArrowLeft size={18} />}>
          Back to editing
        </LinkButton>
        <Notice className="flex-1">Preview: this is how the story looks to a reader who can open it. Unsaved changes aren&apos;t shown.</Notice>
      </div>
      <StoryReader story={{ ...card, status: "published" }} html={found.content} signedIn preview prereads={prereads} />
    </>
  );
}

export default function PreviewPage({ params }: PageProps<"/admin/stories/[id]/preview">) {
  return (
    <Suspense fallback={<LoadingCards count={2} />}>
      <Preview params={params} />
    </Suspense>
  );
}
