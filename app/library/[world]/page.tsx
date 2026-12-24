import { Sparkles } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/library/breadcrumbs";
import { EmptyState } from "@/components/library/empty-state";
import { StorylineCard } from "@/components/library/storyline-card";
import { WorldBar } from "@/components/library/world-bar";
import { LoadingCards } from "@/components/site/loading";
import { Page } from "@/components/site/page";
import { SetupNeeded } from "@/components/site/setup-needed";
import { TextLink } from "@/components/site/text-link";
import { WorldSymbol } from "@/components/world/WorldSymbol";
import { loadOrNull } from "@/lib/data/errors";
import { getLibrary } from "@/lib/data/library";
import { worldDescription } from "@/lib/worlds/description";

export async function generateMetadata({ params }: PageProps<"/library/[world]">) {
  const { world: slug } = await params;
  const library = await loadOrNull(getLibrary);
  const world = library?.worlds.find((w) => w.slug === slug);
  return { title: world ? `${world.name} · Story Library` : "Story Library" };
}

async function WorldView({ params }: { params: PageProps<"/library/[world]">["params"] }) {
  const { world: slug } = await params;
  const library = await loadOrNull(getLibrary);
  if (!library) return <SetupNeeded />;
  const world = library.worlds.find((w) => w.slug === slug);
  if (!world) notFound();

  const lines = library.storylines.filter(
    (l) => l.world_id === world.id && (library.viewer.isAdmin || l.publishedCount > 0),
  );

  return (
    <>
      <WorldBar worlds={library.worlds} currentSlug={world.slug} />
      <Breadcrumbs items={[{ label: "Story Library", href: "/library" }, { label: world.name }]} />
      <div className="mb-8 flex items-center gap-4">
        <WorldSymbol symbol={world.symbol} height={96} name={world.name} decorative color={world.color} />
        <div>
          <h2 className="type-headline-large">{world.name}</h2>
          <p className="mt-1 type-body-large whitespace-pre-line text-on-surface-variant">{worldDescription(world)}</p>
          <p className="mt-1 type-body-medium">
            <TextLink href={`/worlds/${world.slug}`}>About {world.name}</TextLink>
          </p>
        </div>
      </div>
      {lines.length === 0 ? (
        <EmptyState icon={<Sparkles size={32} />} title="There are no stories here yet">
          Check back soon for the first story from {world.name}.
        </EmptyState>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2">
          {lines.map((line) => (
            <li key={line.id}>
              <StorylineCard
                href={`/library/${world.slug}/${line.slug}`}
                title={line.title}
                description={line.description}
                storyCount={library.viewer.isAdmin ? library.storiesIn(line.id).length : line.publishedCount}
                world={world}
                note={library.viewer.isAdmin && line.publishedCount === 0 ? "Not visible to readers yet" : undefined}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function WorldPage({ params }: PageProps<"/library/[world]">) {
  return (
    <Page width="lg">
      <h1 className="sr-only">Story Library</h1>
      <Suspense fallback={<LoadingCards label="Loading this world…" />}>
        <WorldView params={params} />
      </Suspense>
    </Page>
  );
}
