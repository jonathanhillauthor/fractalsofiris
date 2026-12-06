"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/app/auth/actions";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const displayName = String(formData.get("display_name") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const newsletter = formData.get("newsletter_opt_in") === "on";

  if (displayName.length > 50) return { error: "Display name must be 50 characters or fewer." };
  if (bio.length > 280) return { error: "Bio must be 280 characters or fewer." };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return { error: "You're signed out. Please sign in again." };

  // Row-level security also guarantees users can only update their own row.
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: displayName || null,
      bio: bio || null,
      newsletter_opt_in: newsletter,
    })
    .eq("id", data.claims.sub);
  if (error) return { error: error.message };

  refresh(); // update the header with the new name
  return { message: "Saved." };
}
