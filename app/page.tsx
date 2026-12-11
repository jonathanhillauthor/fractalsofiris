import { Library, Orbit, Sparkles } from "lucide-react";
import { Suspense } from "react";
import { FeaturedExcerpts } from "@/components/home/featured-excerpts";
import { HomePoll } from "@/components/home/home-poll";
import { StoryCard } from "@/components/library/story-card";
import { Skeleton } from "@/components/site/loading";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextLink } from "@/components/site/text-link";
import { ABOUT_LINK, TAGLINE, WHAT_WE_DO } from "@/content/home";
import { MAP_TEASER } from "@/content/map";
import { lockedMessage } from "@/lib/access";
import { loadOrNull } from "@/lib/data/errors";
import { getFeaturedExcerpts } from "@/lib/data/home";
import { getLatestStory, getLibrary, getViewer } from "@/lib/data/library";
import { getCardStatuses } from "@/lib/reading/cards";

async function Excerpts() {
  const excerpts = await loadOrNull(getFeaturedExcerpts);
  return <FeaturedExcerpts excerpts={excerpts ?? []} />;
}

async function LatestStory() {
  const [story, library] = await Promise.all([loadOrNull(getLatestStory), loadOrNull(getLibrary)]);
  if (!story || !library) return null;
  const statuses = await getCardStatuses([story.id]);
  return (
    <section aria-labelledby="latest-heading" className="flex flex-col gap-4">
      <h2 id="latest-heading" className="type-headline-small">
        Latest story
      </h2>
      <div className="max-w-2xl">
        <StoryCard
          {...story}
          storylineTitle={story.storyline.title}
          lockedMessage={story.canRead ? undefined : lockedMessage(story, library.levels, library.viewer)}
          showSignIn={!library.viewer.signedIn}
          reading={statuses?.get(story.id)}
        />
      </div>
    </section>
  );
}

// Buttons under the tagline: "Join free" only for visitors without an account.
async function HeroActions() {
  const viewer = await getViewer();
  return (
    <>
      <LinkButton href="/library" icon={<Library size={18} />}>
        Browse the library
      </LinkButton>
      {!viewer.signedIn && (
        <LinkButton href="/signup" variant="tonal">
          Join free
        </LinkButton>
      )}
    </>
  );
}

async function JoinCallToAction() {
  const viewer = await getViewer();
  if (viewer.signedIn) return null;
  return (
    <Card variant="filled" className="flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="type-title-large">Join free</h2>
        <p className="mt-1 type-body-medium text-on-surface-variant">
          A free account unlocks free-account stories, lets you vote in polls, and tells you when new stories arrive.
        </p>
      </div>
      <LinkButton href="/signup" icon={<Sparkles size={18} />}>
        Create a free account
      </LinkButton>
    </Card>
  );
}

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-4 py-10 sm:px-6 sm:py-14">
      <section className="flex flex-col items-start gap-5">
        <h1 className="type-display-medium text-on-surface sm:type-display-large">Fractals of Iris</h1>
        <p className="max-w-2xl font-serif text-xl leading-8 text-on-surface-variant">{TAGLINE}</p>
        <div className="flex min-h-10 flex-wrap gap-3">
          <Suspense fallback={<LinkButton href="/library">Browse the library</LinkButton>}>
            <HeroActions />
          </Suspense>
        </div>
      </section>

      <Suspense fallback={<Skeleton className="h-56 w-full" />}>
        <Excerpts />
      </Suspense>

      <section aria-labelledby="what-heading" className="grid gap-4 md:grid-cols-[1fr_2fr]">
        <h2 id="what-heading" className="type-headline-small">
          {WHAT_WE_DO.title}
        </h2>
        <div className="flex max-w-prose flex-col gap-3 type-body-large text-on-surface-variant">
          {WHAT_WE_DO.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p>
            <TextLink href="/about">{ABOUT_LINK}</TextLink>
          </p>
        </div>
      </section>

      <Suspense fallback={<Skeleton className="h-48 w-full max-w-2xl" />}>
        <LatestStory />
      </Suspense>

      <Suspense fallback={null}>
        <HomePoll />
      </Suspense>

      <Card variant="outlined" className="flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <Orbit size={32} aria-hidden="true" className="shrink-0 text-secondary" />
          <div>
            <h2 className="type-title-large">{MAP_TEASER.title}</h2>
            <p className="mt-1 type-body-medium text-on-surface-variant">{MAP_TEASER.body}</p>
          </div>
        </div>
        <LinkButton href="/map" variant="tonal">
          {MAP_TEASER.link}
        </LinkButton>
      </Card>

      <Suspense fallback={null}>
        <JoinCallToAction />
      </Suspense>
    </div>
  );
}
