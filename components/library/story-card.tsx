import { BookOpen, Lock } from "lucide-react";
import Link from "next/link";
import { WorldFrame } from "@/components/world/WorldFrame";
import { cn } from "@/lib/cn";
import { pageCountLabel } from "@/lib/config";

export type StoryCardProps = {
  slug: string;
  title: string;
  summary: string;
  word_count: number;
  status: "draft" | "published";
  canRead: boolean;
  lockedMessage?: string;
  world: { name: string; color: string; symbol: string };
  storylineTitle?: string;
  /** Show a "Sign in / Join free" prompt on locked cards (visitors only). */
  showSignIn?: boolean;
  headingLevel?: "h2" | "h3";
};

// A story in a list: title, short summary and page count, in its world's frame.
// Locked stories are greyed out with a lock and a short message. The whole card
// is clickable (the title link is stretched over it).
export function StoryCard({
  slug,
  title,
  summary,
  word_count,
  status,
  canRead,
  lockedMessage,
  world,
  storylineTitle,
  showSignIn,
  headingLevel: Heading = "h3",
}: StoryCardProps) {
  const locked = !canRead;
  return (
    <WorldFrame
      color={world.color}
      symbol={world.symbol}
      muted={locked}
      className="group h-full has-[a.story-link:hover]:shadow-e1"
      contentClassName="flex h-full flex-col gap-3"
    >
      <div className="flex flex-wrap items-center gap-2 type-label-medium text-on-surface-variant">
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
        </Link>
      </Heading>
      {summary && <p className="type-body-medium text-on-surface-variant">{summary}</p>}
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 type-label-large text-on-surface-variant">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen size={16} aria-hidden="true" />
          {pageCountLabel(word_count)}
        </span>
        {locked && (
          <span className="inline-flex items-center gap-1.5">
            <Lock size={16} aria-hidden="true" />
            {lockedMessage ?? "Locked"}
          </span>
        )}
      </div>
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
