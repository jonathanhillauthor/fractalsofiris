import "server-only";
import { loadOrNull } from "@/lib/data/errors";
import { getViewer } from "@/lib/data/library";
import { getProgressForStories } from "./progress";
import { cardStatus, type CardStatus } from "./status";

/**
 * Star, bookmark and finished state for a page of story cards, in one query.
 * Null (show no icons or stars) for visitors, without asking the database,
 * and when the story_progress table isn't set up yet.
 */
export async function getCardStatuses(storyIds: string[]): Promise<Map<string, CardStatus> | null> {
  const viewer = await getViewer();
  if (!viewer.signedIn) return null;
  const rows = await loadOrNull(() => getProgressForStories(storyIds));
  if (!rows) return null;
  return new Map(storyIds.map((id) => [id, cardStatus(rows.get(id))]));
}
