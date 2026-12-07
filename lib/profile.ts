import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type Profile = {
  id: string;
  display_name: string | null;
  avatar_path: string | null;
  bio: string | null;
  newsletter_opt_in: boolean;
  email_notifications: boolean;
  role: "fan" | "author";
};

export type CurrentUser = {
  id: string;
  email: string | undefined;
  profile: Profile | null;
  /** The author (role "author") is the site's admin. See decision 0011. */
  isAdmin: boolean;
};

// The signed-in user's id, email and profile, or null if nobody is signed in.
// getClaims() verifies the login token, so this is safe to use for access checks.
// Wrapped in React's cache() so the header and the page share one lookup per request.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", claims.sub)
    .maybeSingle<Profile & Record<string, unknown>>();

  const normalized: Profile | null = profile
    ? {
        id: profile.id,
        display_name: profile.display_name,
        avatar_path: profile.avatar_path,
        bio: profile.bio,
        newsletter_opt_in: profile.newsletter_opt_in,
        // Column added by the whole-site-v1 migration; default on until it exists.
        email_notifications: profile.email_notifications ?? true,
        role: profile.role,
      }
    : null;

  return {
    id: claims.sub,
    email: claims.email as string | undefined,
    profile: normalized,
    isAdmin: normalized?.role === "author",
  };
});
