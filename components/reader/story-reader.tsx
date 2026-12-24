import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Lock } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Breadcrumbs } from "@/components/library/breadcrumbs";
import { PrereadList, type Preread } from "@/components/library/preread-list";
import { Notice } from "@/components/site/page";
import { LinkButton } from "@/components/ui/button";
import { WorldFrame } from "@/components/world/WorldFrame";
import { pageCountLabel, storyYearLabel } from "@/lib/config";
import type { ReaderState } from "@/lib/reading/reader-state";
import { prepareStoryText } from "@/lib/reading/story-text";
import { SaveStoryButton } from "@/components/reading/save-story-button";
import { FinishReading } from "./finish-reading";
import { ReadingProgress } from "./reading-progress";
import { ReadingSession } from "./reading-session";

type StoryLink = { slug: string; title: string } | null;

export type StoryReaderProps = {
  story: {
    title: string;
    summary: string;
    word_count: number;
    status: "draft" | "published";
    year?: number | null;
    world: { slug: string; name: string; color: string; symbol: string };
    storyline: { slug: string; title: string };
  };
  /** The story text, or null when the reader may not read it. */
  html: string | null;
  lockedMessage?: string;
  signedIn: boolean;
  previous?: StoryLink;
  next?: StoryLink;
  /** Stories the author suggests reading first. */
  prereads?: Preread[];
  /** Admin preview: no navigation links, a banner instead. */
  preview?: boolean;
  /** The signed-in reader's bookmarks and progress; omitted for visitors and previews. */
  reading?: ReaderState | null;
};

// The reading view: world-framed header (title, summary, page count), then the
// text in the reading font. When the story is locked, the text is never
// fetched and a sign-in message is shown instead.
export function StoryReader({ story, html, lockedMessage, signedIn, previous, next, prereads = [], preview, reading }: StoryReaderProps) {
  const { world, storyline } = story;
  // Sanitised again here (it was cleaned on save too), so only safe
  // formatting tags can ever reach the page. Each block gets a number
  // (data-block) so bookmarks can find it.
  const text = html !== null ? prepareStoryText(html) : null;
  const storyText = text && (
    <>
      <div id="story-text" className="story-text mx-auto mt-10 px-1" dangerouslySetInnerHTML={{ __html: text.html }} />
      <p aria-hidden="true" className="mt-10 text-center text-world-ink">
        ◆
      </p>
    </>
  );
  return (
    <article style={{ "--world": world.color } as CSSProperties} className="mx-auto w-full max-w-3xl">
      {!preview && (
        <Breadcrumbs
          items={[
            { label: "Story Library", href: "/library" },
            { label: world.name, href: `/library/${world.slug}` },
            { label: storyline.title, href: `/library/${world.slug}/${storyline.slug}` },
          ]}
        />
      )}
      {story.status === "draft" && (
        <Notice tone="info" className="mb-4">
          Draft: only you (the admin) can see this story. Publish it from the admin page to share it.
        </Notice>
      )}

      <WorldFrame
        color={world.color}
        symbol={world.symbol}
        symbolLabel={world.name}
        symbolHeight={72}
        contentClassName="text-center"
      >
        <p className="type-label-large text-on-surface-variant">
          {world.name} · {storyline.title}
        </p>
        <h1 className="mx-auto mt-2 max-w-[20ch] type-display-small text-balance text-on-surface">{story.title}</h1>
        {story.summary && (
          <p className="mx-auto mt-4 max-w-prose type-body-large text-on-surface-variant">{story.summary}</p>
        )}
        <p className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 type-label-large text-on-surface-variant">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen size={16} aria-hidden="true" />
            {pageCountLabel(story.word_count)}
          </span>
          {typeof story.year === "number" && (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={16} aria-hidden="true" />
              {storyYearLabel(story.year)}
            </span>
          )}
        </p>
        <PrereadList prereads={prereads} />
      </WorldFrame>

      {text ? (
        <>
          {!preview && <ReadingProgress targetId="story-text" />}
          {reading && !preview ? (
            <ReadingSession
              key={reading.visitId}
              state={reading}
              blocks={text.blocks}
              title={story.title}
              saveButton={<SaveStoryButton storyId={reading.storyId} saved={reading.saved} />}
            >
              {storyText}
              <FinishReading next={next} />
            </ReadingSession>
          ) : (
            <>
              {storyText}
              {!signedIn && !preview && (
                <p className="mt-8 text-center type-body-medium text-on-surface-variant">
                  <Link href="/login" className="rounded-xs text-primary underline underline-offset-2">
                    Sign in to keep track of the stories you finish
                  </Link>
                </p>
              )}
            </>
          )}
        </>
      ) : (
        <div className="mx-auto mt-10 flex max-w-md flex-col items-center gap-4 text-center">
          <Lock size={32} aria-hidden="true" className="text-on-surface-variant" />
          <p className="type-title-large">{lockedMessage ?? "This story is locked."}</p>
          {!signedIn && (
            <>
              <p className="type-body-medium text-on-surface-variant">
                A free account takes a minute, and unlocks every free-account story.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <LinkButton href="/signup">Join free</LinkButton>
                <LinkButton href="/login" variant="outlined">
                  Sign in
                </LinkButton>
              </div>
            </>
          )}
        </div>
      )}

      {!preview && (previous || next) && (
        <nav aria-label="More in this storyline" className="mt-12 grid gap-3 border-t border-outline-variant pt-6 sm:grid-cols-2">
          {previous ? (
            <Link
              href={`/stories/${previous.slug}`}
              className="state-layer flex flex-col gap-1 rounded-md border border-outline-variant p-4"
            >
              <span className="inline-flex items-center gap-1 type-label-medium text-on-surface-variant">
                <ArrowLeft size={16} aria-hidden="true" /> Previous story
              </span>
              <span className="type-title-medium">{previous.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={`/stories/${next.slug}`}
              className="state-layer flex flex-col items-end gap-1 rounded-md border border-outline-variant p-4 text-right"
            >
              <span className="inline-flex items-center gap-1 type-label-medium text-on-surface-variant">
                Next story <ArrowRight size={16} aria-hidden="true" />
              </span>
              <span className="type-title-medium">{next.title}</span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
