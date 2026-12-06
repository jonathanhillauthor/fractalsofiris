import { createClient } from "@/lib/supabase/server";

export type Profile = {
  id: string;
  display_name: string | null;
  avatar_path: string | null;
  bio: string | null;
  newsletter_opt_in: boolean;
  role: "fan" | "author";
};

// The signed-in user's id, email and profile, or null if nobody is signed in.
// getClaims() verifies the login token, so this is safe to use for access checks.
export async function getCurrentUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_path, bio, newsletter_opt_in, role")
    .eq("id", claims.sub)
    .maybeSingle<Profile>();

  return { id: claims.sub, email: claims.email as string | undefined, profile };
}
