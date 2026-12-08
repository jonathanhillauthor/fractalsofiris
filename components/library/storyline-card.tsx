import Link from "next/link";
import { WorldFrame } from "@/components/world/WorldFrame";

// A storyline in a world's list: title, description and how many stories.
export function StorylineCard({
  href,
  title,
  description,
  storyCount,
  world,
  note,
}: {
  href: string;
  title: string;
  description: string | null;
  storyCount: number;
  world: { name: string; color: string; symbol: string };
  /** Extra line for the admin, e.g. "Not visible to readers yet". */
  note?: string;
}) {
  return (
    <WorldFrame color={world.color} symbol={world.symbol} className="h-full" contentClassName="flex h-full flex-col gap-2">
      <p className="type-label-medium text-on-surface-variant">{world.name}</p>
      <h3 className="type-headline-small">
        <Link
          href={href}
          className="rounded-xs after:absolute after:inset-0 after:rounded-md after:content-[''] hover:underline"
        >
          {title}
        </Link>
      </h3>
      {description && <p className="type-body-medium text-on-surface-variant">{description}</p>}
      <p className="mt-auto pt-1 type-label-large text-on-surface-variant">
        {storyCount === 1 ? "1 story" : `${storyCount} stories`}
        {note && <span className="block type-label-medium text-tertiary">{note}</span>}
      </p>
    </WorldFrame>
  );
}
