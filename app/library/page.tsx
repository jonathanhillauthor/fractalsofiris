import { Library } from "lucide-react";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/library/breadcrumbs";
import { EmptyState } from "@/components/library/empty-state";
import { LibraryMode } from "@/components/library/library-mode";
import { StorylineCard } from "@/components/library/storyline-card";
import { StoryList } from "@/components/library/storyline-view";
import { WorldBar } from "@/components/library/world-bar";
import { LoadingCards } from "@/components/site/loading";
import { Page } from "@/components/site/page";
import { SetupNeeded } from "@/components/site/setup-needed";
import { LinkButton } from "@/components/ui/button";
import { loadOrNull } from "@/lib/data/errors";
import { getLibrary } from "@/lib/data/library";

export const metadata = { title: "Story Library" };

async function LibraryHome() {
  const library = await loadOrNull(getLibrary);
  if (!library) return <SetupNeeded />;
  const { worlds, storylines, viewer, levels } = library;

  const withStories = storylines.filter((l) => l.publishedCount > 0);
  const bar = <WorldBar worlds={worlds} />;

  // While exactly one storyline has published stories, readers land straight
  // on its story list.
  if (withStories.length === 1 && !viewer.isAdmin) {
    const line = withStories[0];
    const world = worlds.find((w) => w.id === line.world_id)!;
    return (
      <>
        {bar}
        <Breadcrumbs
          items={[{ label: world.name, href: `/library/${world.slug}` }, { label: line.title }]}
        />
        <h2 className="mb-2 type-headline-medium">{line.title}</h2>
        {line.description && <p className="mb-6 type-body-large text-on-surface-variant">{line.description}</p>}
        <StoryList stories={library.storiesIn(line.id)} levels={levels} viewer={viewer} />
      </>
    );
  }

  const visible = viewer.isAdmin ? storylines : withStories;
  if (visible.length === 0) {
    return (
      <>
        {bar}
        <EmptyState
          icon={<Library size={32} />}
          title="The library opens soon"
          action={!viewer.signedIn && <LinkButton href="/signup">Join free to hear first</LinkButton>}
        >
          The first stories are being prepared. Each of the twelve worlds above will light up as its stories arrive.
        </EmptyState>
      </>
    );
  }

  return (
    <>
      {bar}
      <p className="mb-6 type-body-large text-on-surface-variant">Choose a world above, or start with a storyline:</p>
      <ul className="grid gap-6 md:grid-cols-2">
        {visible.map((line) => {
          const world = worlds.find((w) => w.id === line.world_id)!;
          return (
            <li key={line.id}>
              <StorylineCard
                href={`/library/${world.slug}/${line.slug}`}
                title={line.title}
                description={line.description}
                storyCount={viewer.isAdmin ? library.storiesIn(line.id).length : line.publishedCount}
                world={world}
                note={viewer.isAdmin && line.publishedCount === 0 ? "Not visible to readers yet" : undefined}
              />
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function LibraryPage() {
  return (
    <Page title="Story Library" width="lg">
      <LibraryMode>
        <Suspense fallback={<LoadingCards label="Loading the library…" />}>
          <LibraryHome />
        </Suspense>
      </LibraryMode>
    </Page>
  );
}
