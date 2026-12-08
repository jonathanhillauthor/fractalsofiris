import type { getLibrary } from "@/lib/data/library";

// <option>s for every storyline, grouped by world.
export function StorylineOptions({ library }: { library: Awaited<ReturnType<typeof getLibrary>> }) {
  return (
    <>
      {library.worlds
        .filter((w) => library.storylines.some((l) => l.world_id === w.id))
        .map((world) => (
          <optgroup key={world.id} label={world.name}>
            {library.storylines
              .filter((l) => l.world_id === world.id)
              .map((line) => (
                <option key={line.id} value={line.id}>
                  {line.title}
                </option>
              ))}
          </optgroup>
        ))}
    </>
  );
}
