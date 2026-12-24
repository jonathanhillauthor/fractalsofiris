import { Bookmark, BookOpen, CalendarDays, CircleCheckBig, Lock } from "lucide-react";
import Link from "next/link";
import { SaveStoryButton } from "@/components/reading/save-story-button";
import { WorldFrame } from "@/components/world/WorldFrame";
import { cn } from "@/lib/cn";
import { pageCountLabel, storyYearLabel } from "@/lib/config";
import { progressLabel } from "@/lib/reading/position";
import { statusLabel, type CardStatus } from "@/lib/reading/status";

export type StoryCardProps = {
  id?: string;
  slug: string;
  title: string;
  summary: string;
  word_count: number;
  status: "draft" | "published";
  /** The year it takes place; not shown when empty. */
  year?: number | null;
  canRead: boolean;
  lockedMessage?: string;
  world: { name: string; color: string; symbol: string };
  storylineTitle?: string;
  /** Show a "Sign in / Join free" prompt on locked cards (visitors only). */
  showSignIn?: boolean;
  headingLevel?: "h2" | "h3";
  /**
   * The signed-in reader's star, bookmark and finished state. Leave it out
   * for visitors (or before the reading tables exist): no icons, no star.
   */
  reading?: CardStatus;
  /** Show "About 40% read" (My Library's Continue reading). */
  showProgress?: boolean;
};

// A story in a list: title, short summary and page count, in its world's frame.
// Locked stories are greyed out with a lock and a short message. The whole card
// is clickable (the title link is stretched over it). For signed-in readers,
// a corner shows a bookmark and a check (finished) and the star button, which
// sits above the stretched link so it can be pressed without opening the story.
export function StoryCard({
  id,
  slug,
  title,
  summary,
  word_count,
  status,
  year,
  canRead,
  lockedMessage,
  world,
  storylineTitle,
  showSignIn,
  headingLevel: Heading = "h3",
  reading,
  showProgress = false,
}: StoryCardProps) {
  const locked = !canRead;
  const mine = reading && canRead && id ? reading : null;
  const label = mine ? statusLabel(mine) : "";
  return (
    <WorldFrame
      color={world.color}
      symbol={world.symbol}
      muted={locked}
      className="group h-full has-[a.story-link:hover]:shadow-e1"
      contentClassName="flex h-full flex-col gap-3"
    >
      <div className={cn("flex flex-wrap items-center gap-2 type-label-medium text-on-surface-variant", mine && "pr-20")}>
        <span>{storylineTitle ? `${world.name} · ${storylineTitle}` : world.name}</span>
        {status === "draft" && (
          <span className="rounded-xs bg-tertiary-container px-1.5 py-0.5 text-on-tertiary-container">Draft</span>
        )}
      </div>
      <Heading className={cn("type-headline-small", locked ? "text-on-surface-variant" : "text-on-surface")}>
        <Link
          href={`/stories/${slug}`}
          className="story-link rounded-xs after:absolute after:inset-0 after:rounded-md after:content-[''] hover:underline"
        >
          {title}
          {locked && <span className="sr-only"> (locked)</span>}
          {label && <span className="sr-only"> ({label})</span>}
        </Link>
      </Heading>
      {summary && <p className="type-body-medium text-on-surface-variant">{summary}</p>}
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 type-label-large text-on-surface-variant">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen size={16} aria-hidden="true" />
          {pageCountLabel(word_count)}
        </span>
        {typeof year === "number" && (
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays size={16} aria-hidden="true" />
            {storyYearLabel(year)}
          </span>
        )}
        {locked && (
          <span className="inline-flex items-center gap-1.5">
            <Lock size={16} aria-hidden="true" />
            {lockedMessage ?? "Locked"}
          </span>
        )}
        {mine && showProgress && mine.progress !== null && <span>{progressLabel(mine.progress)}</span>}
      </div>
      {mine && mine.progress !== null && (
        <div aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-surface-container-highest">
          <div className="h-full rounded-full bg-world-ink" style={{ width: `${Math.max(3, Math.round(mine.progress * 100))}%` }} />
        </div>
      )}
      {mine && id && (
        // Corner: icons for bookmarked and finished, then the star button.
        <div className="absolute top-2 right-2 z-10 flex items-center gap-0.5 text-world-ink">
          {mine.bookmarked && <Bookmark size={18} aria-hidden="true" fill="currentColor" className="mx-1" />}
          {mine.finished && <CircleCheckBig size={18} aria-hidden="true" className="mx-1" />}
          <SaveStoryButton storyId={id} saved={mine.saved} className={mine.saved ? undefined : "text-on-surface-variant"} />
        </div>
      )}
      {locked && showSignIn && (
        <div className="relative z-10 flex flex-wrap gap-x-4 gap-y-1 type-label-large">
          <Link href="/login" className="rounded-xs text-primary underline underline-offset-2">
            Sign in
          </Link>
          <Link href="/signup" className="rounded-xs text-primary underline underline-offset-2">
            Join free
          </Link>
        </div>
      )}
    </WorldFrame>
  );
}
