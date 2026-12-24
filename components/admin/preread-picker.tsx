"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/text-field";

export type PrereadOption = { id: string; title: string; storylineId: string; draft: boolean };
export type PrereadStoryline = { id: string; label: string };

// Choosing a story's suggested pre-reads: pick a storyline, then one of its
// stories, and press Add. The chosen ones are sent with the form as hidden
// "prereads" fields, in the order they were added.
export function PrereadPicker({
  storylines,
  stories,
  initial = [],
  initialStorylineId,
}: {
  storylines: PrereadStoryline[];
  /** Every story that can be suggested (leave out the story being edited). */
  stories: PrereadOption[];
  initial?: string[];
  initialStorylineId?: string;
}) {
  const [chosen, setChosen] = useState(() => initial.filter((id) => stories.some((s) => s.id === id)));
  const withStories = storylines.filter((l) => stories.some((s) => s.storylineId === l.id));
  const [storylineId, setStorylineId] = useState(
    withStories.find((l) => l.id === initialStorylineId)?.id ?? withStories[0]?.id ?? "",
  );
  const available = stories.filter((s) => s.storylineId === storylineId && !chosen.includes(s.id));
  const [picked, setPicked] = useState("");
  const storyId = available.some((s) => s.id === picked) ? picked : (available[0]?.id ?? "");

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1 type-title-medium">Suggested pre-reads (optional)</legend>
      {/* Tells the server this form includes pre-reads, even when the list is empty. */}
      <input type="hidden" name="has_prereads" value="1" />
      {chosen.map((id) => (
        <input key={id} type="hidden" name="prereads" value={id} />
      ))}

      {chosen.length > 0 && (
        <ul className="flex flex-col gap-1">
          {chosen.map((id) => {
            const story = stories.find((s) => s.id === id)!;
            return (
              <li key={id} className="flex items-center justify-between gap-2 rounded-sm bg-surface-container-high py-1 pr-1 pl-4">
                <span className="type-body-large">
                  {story.title}
                  {story.draft && <span className="text-on-surface-variant"> (draft: hidden until published)</span>}
                </span>
                <button
                  type="button"
                  onClick={() => setChosen((c) => c.filter((x) => x !== id))}
                  aria-label={`Remove ${story.title}`}
                  title="Remove"
                  className="state-layer grid size-10 shrink-0 cursor-pointer place-items-center rounded-full"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {withStories.length === 0 ? (
        <p className="type-body-medium text-on-surface-variant">There are no other stories to suggest yet.</p>
      ) : (
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
          {/* These two only help choose; the server ignores them. */}
          <Select
            id="preread-storyline"
            name="preread_storyline"
            label="From storyline"
            value={storylineId}
            onChange={(e) => setStorylineId(e.target.value)}
          >
            {withStories.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </Select>
          <Select
            id="preread-story"
            name="preread_story"
            label="Story"
            value={storyId}
            disabled={available.length === 0}
            onChange={(e) => setPicked(e.target.value)}
          >
            {available.length === 0 && <option value="">All added</option>}
            {available.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
                {s.draft ? " (draft)" : ""}
              </option>
            ))}
          </Select>
          <Button
            type="button"
            variant="tonal"
            className="h-14"
            icon={<Plus size={18} />}
            disabled={!storyId}
            onClick={() => setChosen((c) => [...c, storyId])}
          >
            Add
          </Button>
        </div>
      )}
    </fieldset>
  );
}
