import "server-only";
import type { User } from "@supabase/supabase-js";
import { after } from "next/server";
import { addToKit, kitConfig } from "@/lib/kit";
import type { createClient } from "@/lib/supabase/server";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

/**
 * Once someone has confirmed their email and signed in (from an email link or
 * with their password), make sure Kit has them if they want story emails
 * (decision 0030). The Kit call runs after the response is sent, so it never
 * slows the sign-in down. Kit keeps anyone who unsubscribed through Kit
 * unsubscribed, so calling this on every sign-in is safe.
 */
export async function syncToKit(supabase: ServerClient, user: User | null) {
  if (!user?.email) return;
  if (!kitConfig()) {
    console.warn("Kit: skipped adding a subscriber because KIT_API_KEY isn't set.");
    return;
  }
  const { data, error } = await supabase
    .from("profiles")
    .select("email_notifications, display_name")
    .eq("id", user.id)
    .maybeSingle();
  if (error || !data) {
    console.error("Kit: skipped adding a subscriber because their profile couldn't be read:", error?.message ?? "no profile row");
    return;
  }
  if (!data.email_notifications) {
    console.info("Kit: not adding a subscriber who has story emails turned off.");
    return;
  }
  const email = user.email;
  const name = data.display_name;
  after(() => addToKit(email, name));
}
