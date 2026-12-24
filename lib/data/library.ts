import "server-only";
import { cache } from "react";
import { canReadStory, type AccessLevel, type Viewer } from "@/lib/access";
import type { Tables } from "@/lib/database.types";
import { getCurrentUser } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { check, isMissingSchema, loadOrNull } from "./errors";

// Reading the library. Every query runs as the current visitor, so the
// database's row-level security decides what comes back: readers get
// published stories only, the admin gets drafts too, and story text only
// comes back to people allowed to read it.

export type World = Tables<"worlds">;
export type Storyline = Tables<"storylines">;
export type StoryMeta = Omit<Tables<"stories">, "created_at" | "updated_at">;

export type StoryCardData = StoryMeta & {
  storyline: Pick<Storyline, "id" | "slug" | "title">;
  world: Pick<World, "id" | "slug" | "name" | "color" | "symbol">;
  canRead: boolean;
};

const STORY_COLUMNS =
  "id, storyline_id, position, slug, title, summary, word_count, status, access_level, published_at";

export const getViewer = cache(async (): Promise<Viewer & { userId: string | null }> => {
  const user = await getCurrentUser();
  return { signedIn: !!user, isAdmin: !!user?.isAdmin, userId: user?.id ?? null };
});

export const getAccessLevels = cache(async (): Promise<AccessLevel[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("access_levels").select("key, name, rank").order("rank");
  check(error, "access levels");
  return data;
});

export const getWorlds = cache(async (): Promise<World[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("worlds").select("*").order("position");
  check(error, "worlds");
  return data;
});

// Storylines the viewer may see (readers: only ones with a published story).
export const getStorylines = cache(async (): Promise<Storyline[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("storylines").select("*").order("position").order("created_at");
  check(error, "storylines");
  return data;
});

// Every story the viewer may see (readers: published only), without text.
// `hasDetails` is false until supabase/story-year-and-prereads.sql has been
// run: the site then works as before, without years and pre-reads.
const loadStories = cache(async (): Promise<{ stories: StoryMeta[]; hasDetails: boolean }> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stories")
    .select(`${STORY_COLUMNS}, year`)
    .order("position")
    .order("created_at");
  if (!isMissingSchema(error)) {
    check(error, "stories");
    return { stories: data ?? [], hasDetails: true };
  }
  const old = await supabase.from("stories").select(STORY_COLUMNS).order("position").order("created_at");
  check(old.error, "stories");
  return { stories: old.data.map((s) => ({ ...s, year: null })), hasDetails: false };
});

/** The ids of a story's suggested pre-reads, in order (only ones the viewer may see). */
export async function getPrereadIds(storyId: string): Promise<string[]> {
  const ids = await loadOrNull(async () => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("story_prereads")
      .select("preread_id")
      .eq("story_id", storyId)
      .order("position");
    check(error, "the suggested pre-reads");
    return data.map((r) => r.preread_id);
  });
  return ids ?? [];
}

/** Everything the library pages need, joined up in memory (the site is small). */
export const getLibrary = cache(async () => {
  const [worlds, storylines, { stories, hasDetails }, levels, viewer] = await Promise.all([
    getWorlds(),
    getStorylines(),
    loadStories(),
    getAccessLevels(),
    getViewer(),
  ]);

  const published = stories.filter((s) => s.status === "published");
  const publishedCount = (storylineId: string) => published.filter((s) => s.storyline_id === storylineId).length;

  const worldsWithInfo = worlds.map((world) => {
    const lines = storylines.filter((l) => l.world_id === world.id);
    const hasPublished = lines.some((l) => publishedCount(l.id) > 0);
    const draftCount = stories.filter((s) => s.status === "draft" && lines.some((l) => l.id === s.storyline_id)).length;
    return { ...world, storylineCount: lines.length, hasPublished, draftCount };
  });

  function toCard(story: StoryMeta): StoryCardData | null {
    const storyline = storylines.find((l) => l.id === story.storyline_id);
    const world = storyline && worlds.find((w) => w.id === storyline.world_id);
    if (!storyline || !world) return null;
    return {
      ...story,
      storyline: { id: storyline.id, slug: storyline.slug, title: storyline.title },
      world: { id: world.id, slug: world.slug, name: world.name, color: world.color, symbol: world.symbol },
      canRead: canReadStory(story, levels, viewer),
    };
  }

  return {
    viewer,
    levels,
    worlds: worldsWithInfo,
    storylines: storylines.map((l) => ({ ...l, publishedCount: publishedCount(l.id) })),
    stories,
    /** Whether the database can store years and pre-reads yet. */
    hasStoryDetails: hasDetails,
    toCard,
    storiesIn(storylineId: string) {
      return stories
        .filter((s) => s.storyline_id === storylineId)
        .map(toCard)
        .filter((c): c is StoryCardData => c !== null);
    },
  };
});

/** A story's suggested pre-reads that readers can see (published ones), in order. */
export async function getPrereads(storyId: string): Promise<StoryMeta[]> {
  const [ids, library] = await Promise.all([getPrereadIds(storyId), getLibrary()]);
  return ids.map((id) => library.stories.find((s) => s.id === id && s.status === "published")).filter((s) => s !== undefined);
}

/** The story (without text) for the reader page, or null if it doesn't exist or isn't visible. */
export async function getStoryBySlug(slug: string) {
  const library = await getLibrary();
  const story = library.stories.find((s) => s.slug === slug);
  if (!story) return null;
  const card = library.toCard(story);
  if (!card) return null;
  // Previous and next within the same storyline, in reading order.
  const siblings = library.storiesIn(story.storyline_id).filter((s) => s.status === "published" || library.viewer.isAdmin);
  const index = siblings.findIndex((s) => s.id === story.id);
  return {
    story: card,
    previous: index > 0 ? siblings[index - 1] : null,
    next: index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : null,
    viewer: library.viewer,
    levels: library.levels,
  };
}

/**
 * The story text, or null when the viewer isn't allowed to read it. The
 * database's row-level security makes that decision: for a locked story, the
 * text simply isn't returned.
 */
export async function getStoryText(storyId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("story_bodies")
    .select("content")
    .eq("story_id", storyId)
    .maybeSingle();
  check(error, "the story text");
  return data?.content ?? null;
}

/** The most recently published story, for the home page. */
export async function getLatestStory() {
  const library = await getLibrary();
  const latest = library.stories
    .filter((s) => s.status === "published" && s.published_at)
    .sort((a, b) => (b.published_at ?? "").localeCompare(a.published_at ?? ""))[0];
  return latest ? library.toCard(latest) : null;
}
