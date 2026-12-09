import { ArrowDown, ArrowUp, Eye, Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin/admin-header";
import { ActionButton } from "@/components/admin/confirm-button";
import { EmptyState } from "@/components/library/empty-state";
import { LoadingCards } from "@/components/site/loading";
import { SetupNeeded } from "@/components/site/setup-needed";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { WorldSymbol } from "@/components/world/WorldSymbol";
import { cn } from "@/lib/cn";
import { pageCountLabel } from "@/lib/config";
import { loadOrNull } from "@/lib/data/errors";
import { getLibrary } from "@/lib/data/library";
import { moveStory } from "./actions";

export const metadata = { title: "Stories" };

async function StoryTable() {
  const library = await loadOrNull(getLibrary);
  if (!library) return <SetupNeeded />;
  const levelName = (key: string) => library.levels.find((l) => l.key === key)?.name ?? key;

  if (library.stories.length === 0) {
    return (
      <EmptyState title="No stories yet" action={<LinkButton href="/admin/stories/new" icon={<Plus size={18} />}>New story</LinkButton>}>
        Create your first story: paste its text, or import a .docx or .pdf file.
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {library.storylines
        .filter((line) => library.storiesIn(line.id).length > 0)
        .map((line) => {
          const world = library.worlds.find((w) => w.id === line.world_id)!;
          const stories = library.storiesIn(line.id);
          return (
            <section key={line.id} aria-labelledby={`line-${line.id}`}>
              <h2 id={`line-${line.id}`} className="mb-3 flex items-center gap-2 type-title-large">
                <WorldSymbol symbol={world.symbol} height={32} name={world.name} decorative color={world.color} />
                {world.name} · {line.title}
              </h2>
              <Card>
                <ol className="divide-y divide-outline-variant">
                  {stories.map((story, i) => (
                    <li key={story.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                      <span className="w-6 text-right type-label-large text-on-surface-variant">{i + 1}.</span>
                      <div className="min-w-0 flex-1">
                        <Link href={`/admin/stories/${story.id}`} className="type-title-medium hover:underline">
                          {story.title}
                        </Link>
                        <p className="flex flex-wrap gap-x-3 type-body-small text-on-surface-variant">
                          <span
                            className={cn(
                              "rounded-xs px-1.5",
                              story.status === "published"
                                ? "bg-secondary-container text-on-secondary-container"
                                : "bg-tertiary-container text-on-tertiary-container",
                            )}
                          >
                            {story.status === "published" ? "Published" : "Draft"}
                          </span>
                          <span>{levelName(story.access_level)}</span>
                          <span>{pageCountLabel(story.word_count)}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <ActionButton action={moveStory} fields={{ id: story.id, direction: "up" }} label="Move up" icon={<ArrowUp size={18} />} disabled={i === 0} />
                        <ActionButton action={moveStory} fields={{ id: story.id, direction: "down" }} label="Move down" icon={<ArrowDown size={18} />} disabled={i === stories.length - 1} />
                        <LinkButton href={`/admin/stories/${story.id}/preview`} variant="text" icon={<Eye size={18} />}>
                          Preview
                        </LinkButton>
                        <LinkButton href={`/admin/stories/${story.id}`} variant="tonal" icon={<Pencil size={18} />}>
                          Edit
                        </LinkButton>
                      </div>
                    </li>
                  ))}
                </ol>
              </Card>
            </section>
          );
        })}
    </div>
  );
}

export default function AdminStoriesPage() {
  return (
    <>
      <AdminHeader
        title="Stories"
        description="Drafts are only visible to you. Use the arrows to set the reading order within a storyline."
        actions={<LinkButton href="/admin/stories/new" icon={<Plus size={18} />}>New story</LinkButton>}
      />
      <Suspense fallback={<LoadingCards />}>
        <StoryTable />
      </Suspense>
    </>
  );
}
