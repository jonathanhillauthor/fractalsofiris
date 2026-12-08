import "server-only";
import { createClient } from "@/lib/supabase/server";
import { check } from "./errors";
import { getLibrary } from "./library";

export type Excerpt = { id: string; excerpt: string; position: number; is_active: boolean; story_id: string };

/** Excerpts the viewer may see (readers: active ones of published stories), in order. */
export async function getExcerpts() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("home_excerpts")
    .select("id, excerpt, position, is_active, story_id")
    .order("position")
    .order("created_at");
  check(error, "the home page excerpts");
  return data as Excerpt[];
}

/** Active excerpts with their story's card data, for the home page. */
export async function getFeaturedExcerpts() {
  const [excerpts, library] = await Promise.all([getExcerpts(), getLibrary()]);
  return excerpts
    .filter((e) => e.is_active)
    .map((e) => {
      const story = library.stories.find((s) => s.id === e.story_id && s.status === "published");
      const card = story && library.toCard(story);
      return card ? { ...e, story: card } : null;
    })
    .filter((e) => e !== null);
}
