import { BookOpen, Orbit } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Page } from "@/components/site/page";
import { LinkButton } from "@/components/ui/button";
import { MeetingRow } from "@/components/world/meeting-row";
import { WorldSymbol } from "@/components/world/WorldSymbol";
import { MEETS_NOBODY, WORLD_BLURBS, WORLD_PAGE } from "@/content/worlds";
import { loadOrNull } from "@/lib/data/errors";
import { getWorlds } from "@/lib/data/library";
import { DEFAULT_WORLDS } from "@/lib/worlds/defaults";
import { worldDescription } from "@/lib/worlds/description";
import { meetingsFor, yearLabel } from "@/lib/worlds/meetings";

// One page per world: its icon and name, a short blurb, links to its stories
// and to the map, and the worlds it meets (each with a closed-by-default list
// of their next meetings). Names, colours and icons come from
// lib/worlds/defaults.ts. The description is the one written in Admin > Worlds,
// or the line in content/worlds.ts until there is one.

const bySlug = (slug: string) => DEFAULT_WORLDS.find((w) => w.slug === slug);

export function generateStaticParams() {
  return DEFAULT_WORLDS.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: PageProps<"/worlds/[slug]">) {
  const world = bySlug((await params).slug);
  return world ? { title: world.name, description: WORLD_BLURBS[world.slug] } : {};
}

async function Description({ slug }: { slug: string }) {
  const worlds = await loadOrNull(getWorlds);
  return worldDescription({ slug, description: worlds?.find((w) => w.slug === slug)?.description });
}

export default async function WorldPage({ params }: PageProps<"/worlds/[slug]">) {
  const world = bySlug((await params).slug);
  if (!world) notFound();
  const meets = meetingsFor(world.slug);

  return (
    <Page width="sm">
      <div className="flex items-center gap-4">
        <WorldSymbol symbol={world.symbol} height={104} name={world.name} decorative />
        <h1 className="type-display-small text-on-surface">{world.name}</h1>
      </div>

      <p className="mt-6 font-serif text-xl leading-8 whitespace-pre-line text-on-surface-variant">
        <Suspense fallback={WORLD_BLURBS[world.slug]}>
          <Description slug={world.slug} />
        </Suspense>
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <LinkButton href={`/library/${world.slug}`} icon={<BookOpen size={18} />}>
          {WORLD_PAGE.readStories}
        </LinkButton>
        <LinkButton href={`/map?planet=${world.slug}`} variant="tonal" icon={<Orbit size={18} />}>
          {WORLD_PAGE.followOnMap}
        </LinkButton>
      </div>

      <section aria-labelledby="meets-heading" className="mt-10">
        <h2 id="meets-heading" className="type-title-large">
          {WORLD_PAGE.meetsHeading}
        </h2>
        {meets.length === 0 ? (
          <p className="mt-3 type-body-large text-on-surface-variant">{MEETS_NOBODY[world.slug] ?? "None."}</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">
            {meets.map((m) => {
              const other = bySlug(m.slug);
              if (!other) return null;
              return (
                <li key={m.slug}>
                  <MeetingRow
                    href={`/worlds/${other.slug}`}
                    name={other.name}
                    icon={<WorldSymbol symbol={other.symbol} height={40} name={other.name} decorative />}
                    buttonLabel={WORLD_PAGE.nextMeetings}
                  >
                    <ul className="flex flex-wrap gap-2">
                      {m.years.map((y) => (
                        <li key={y} className="rounded-sm bg-surface-container-high px-2.5 py-1 type-label-large text-on-surface">
                          {yearLabel(y)}
                        </li>
                      ))}
                    </ul>
                  </MeetingRow>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </Page>
  );
}
