// "Can this person read this story?" — the app's copy of the rule that the
// database enforces with row-level security (public.can_read_story in
// supabase/migrations/20261207195857_library_and_access.sql). The database is
// what actually protects the text; this copy decides what to show (a lock,
// a sign-in prompt) without asking the database for every story card.

export type AccessLevel = { key: string; name: string; rank: number };

/** Level whose rank a visitor without an account gets. */
export const VISITOR_LEVEL = "everyone";
/** Level whose rank anyone signed in gets (until paid plans exist). */
export const SIGNED_IN_LEVEL = "free";

export type Viewer = { signedIn: boolean; isAdmin: boolean };

export function viewerRank(levels: AccessLevel[], viewer: Viewer) {
  const key = viewer.signedIn ? SIGNED_IN_LEVEL : VISITOR_LEVEL;
  return levels.find((l) => l.key === key)?.rank ?? 0;
}

export function canReadStory(
  story: { status: string; access_level: string },
  levels: AccessLevel[],
  viewer: Viewer,
) {
  if (viewer.isAdmin) return true;
  if (story.status !== "published") return false;
  const level = levels.find((l) => l.key === story.access_level);
  // Unknown level: treat as locked, never as open.
  if (!level) return false;
  return level.rank <= viewerRank(levels, viewer);
}

/** The short message shown on a locked story. */
export function lockedMessage(story: { access_level: string }, levels: AccessLevel[], viewer: Viewer) {
  const level = levels.find((l) => l.key === story.access_level);
  if (!viewer.signedIn && level && level.rank <= viewerRank(levels, { signedIn: true, isAdmin: false })) {
    return "Sign in with a free account to read this story.";
  }
  return `This story is for ${level?.name ?? "members"} readers.`;
}
