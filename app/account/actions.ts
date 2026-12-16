"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { addToKit, kitConfig, removeFromKit } from "@/lib/kit";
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

// "Email me about new stories and polls" (whole-site v1, Stage 9).
export async function updateEmailNotifications(_prev: FormState, formData: FormData): Promise<FormState> {
  const enabled = formData.get("email_notifications") === "on";
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return { error: "You're signed out. Please sign in again." };

  const { error } = await supabase.from("profiles").update({ email_notifications: enabled }).eq("id", data.claims.sub);
  if (error) return { error: "Your setting couldn't be saved. Please try again later." };

  // Story emails are sent by Kit (decision 0030), so tell Kit too.
  const email = typeof data.claims.email === "string" ? data.claims.email : "";
  if (kitConfig() && email) {
    if (enabled) {
      const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", data.claims.sub).maybeSingle();
      after(() => addToKit(email, profile?.display_name));
    } else {
      after(() => removeFromKit(email));
    }
  }
  refresh();
  return { message: enabled ? "Saved. We'll email you about new stories and polls." : "Saved. We won't email you." };
}
