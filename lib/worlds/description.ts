import { WORLD_BLURBS } from "@/content/worlds";

/**
 * A world's description: what the author wrote in Admin > Worlds, or the
 * built-in line about where it sits in the system until there is one.
 */
export function worldDescription(world: { slug: string; description?: string | null }) {
  return world.description?.trim() || WORLD_BLURBS[world.slug] || "";
}
