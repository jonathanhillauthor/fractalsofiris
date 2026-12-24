import { PrereadPicker } from "@/components/admin/preread-picker";
import { TextField } from "@/components/ui/text-field";
import type { getLibrary } from "@/lib/data/library";

// The optional extras on the new-story and edit-story forms: the year the
// story takes place, and the stories suggested before it.
export function StoryDetailsFields({
  library,
  story,
  prereads = [],
}: {
  library: Awaited<ReturnType<typeof getLibrary>>;
  /** The story being edited; leave out for a new one. */
  story?: { id: string; storyline_id: string; year: number | null };
  prereads?: string[];
}) {
  // Before the database change has been run there's nowhere to save these.
  if (!library.hasStoryDetails) {
    return (
      <p className="type-body-medium text-on-surface-variant">
        To add a year and suggested pre-reads, first run supabase/story-year-and-prereads.sql in Supabase.
      </p>
    );
  }
  const storylines = library.worlds.flatMap((w) =>
    library.storylines.filter((l) => l.world_id === w.id).map((l) => ({ id: l.id, label: `${l.title} (${w.name})` })),
  );
  return (
    <>
      <TextField
        name="year"
        label="Year it takes place (optional)"
        type="number"
        step="0.01"
        min={-999999}
        max={999999}
        inputMode="decimal"
        defaultValue={story?.year ?? ""}
        supportingText="On the same calendar as the Fractals Map. Shown to readers as “Year 12”."
        className="sm:max-w-xs"
      />
      <PrereadPicker
        storylines={storylines}
        stories={library.stories
          .filter((s) => s.id !== story?.id)
          .map((s) => ({ id: s.id, title: s.title, storylineId: s.storyline_id, draft: s.status === "draft" }))}
        initial={prereads}
        initialStorylineId={story?.storyline_id}
      />
    </>
  );
}
