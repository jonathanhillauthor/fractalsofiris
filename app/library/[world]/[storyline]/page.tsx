import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/library/breadcrumbs";
import { StoryList } from "@/components/library/storyline-view";
import { WorldBar } from "@/components/library/world-bar";
import { LoadingCards } from "@/components/site/loading";
import { Page } from "@/components/site/page";
import { SetupNeeded } from "@/components/site/setup-needed";
import { WorldSymbol } from "@/components/world/WorldSymbol";
import { loadOrNull } from "@/lib/data/errors";
import { getLibrary } from "@/lib/data/library";

type Params = PageProps<"/library/[world]/[storyline]">["params"];

async function find(params: Params) {
  const { world: worldSlug, storyline: lineSlug } = await params;
  const library = await loadOrNull(getLibrary);
  if (!library) return null;
  const world = library.worlds.find((w) => w.slug === worldSlug);
  const line = world && library.storylines.find((l) => l.world_id === world.id && l.slug === lineSlug);
  return { library, world, line };
}

export async function generateMetadata({ params }: PageProps<"/library/[world]/[storyline]">) {
  const found = await find(params);
  return { title: found?.line ? `${found.line.title} · ${found.world!.name}` : "Story Library" };
}

async function StorylineView({ params }: { params: Params }) {
  const found = await find(params);
  if (!found) return <SetupNeeded />;
  const { library, world, line } = found;
  // Storylines without published stories aren't returned to readers at all.
  if (!world || !line) notFound();

  return (
    <>
      <WorldBar worlds={library.worlds} currentSlug={world.slug} />
      <Breadcrumbs
        items={[
          { label: "Story Library", href: "/library" },
          { label: world.name, href: `/library/${world.slug}` },
          { label: line.title },
        ]}
      />
      <div className="mb-6 flex items-center gap-4">
        <WorldSymbol symbol={world.symbol} height={72} name={world.name} decorative color={world.color} />
        <div>
          <p className="type-label-large text-on-surface-variant">{world.name}</p>
          <h2 className="type-headline-large">{line.title}</h2>
          {line.description && <p className="mt-1 type-body-large text-on-surface-variant">{line.description}</p>}
        </div>
      </div>
      <div className="mt-6">
        <StoryList stories={library.storiesIn(line.id)} levels={library.levels} viewer={library.viewer} />
      </div>
    </>
  );
}

export default function StorylinePage({ params }: PageProps<"/library/[world]/[storyline]">) {
  return (
    <Page width="lg">
      <h1 className="sr-only">Story Library</h1>
      <Suspense fallback={<LoadingCards label="Loading stories…" />}>
        <StorylineView params={params} />
      </Suspense>
    </Page>
  );
}
