import { BookDashed } from "lucide-react";
import { lockedMessage, type AccessLevel, type Viewer } from "@/lib/access";
import type { StoryCardData } from "@/lib/data/library";
import { EmptyState } from "./empty-state";
import { StoryCard } from "./story-card";

// A storyline's stories, in reading order.
export function StoryList({
  stories,
  levels,
  viewer,
  showStoryline = false,
}: {
  stories: StoryCardData[];
  levels: AccessLevel[];
  viewer: Viewer;
  showStoryline?: boolean;
}) {
  if (stories.length === 0) {
    return (
      <EmptyState icon={<BookDashed size={32} />} title="No stories here yet">
        New stories will appear here as soon as they&apos;re published.
      </EmptyState>
    );
  }
  return (
    <ol className="grid gap-6 md:grid-cols-2">
      {stories.map((story) => (
        <li key={story.id}>
          <StoryCard
            {...story}
            storylineTitle={showStoryline ? story.storyline.title : undefined}
            lockedMessage={story.canRead ? undefined : lockedMessage(story, levels, viewer)}
            showSignIn={!viewer.signedIn}
          />
        </li>
      ))}
    </ol>
  );
}
