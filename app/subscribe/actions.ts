"use server";

import { getCurrentUser } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

export type FeedbackState = {
  ok?: boolean;
  error?: string;
  /** What was typed, sent back on errors so the form can be refilled. */
  values?: { message: string; email: string };
};

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Saves a message from the "What would you like to see when you become a Fractal?"
// form. Visitors may leave an email; signed-in fans are attached automatically.
export async function sendFeedback(_prev: FeedbackState, formData: FormData): Promise<FeedbackState> {
  // Spam bots fill in every field, including this one, which people can't see.
  // Pretend it worked so the bot doesn't try again.
  if (String(formData.get("website") ?? "").trim()) return { ok: true };

  const message = String(formData.get("message") ?? "").trim();
  const typedEmail = String(formData.get("email") ?? "").trim();
  const values = { message, email: typedEmail };
  if (!message) return { error: "Please write a message.", values };
  if (message.length > 2000) return { error: "Please keep it under 2000 characters.", values };

  const user = await getCurrentUser();
  let email: string | null = user ? (user.email ?? null) : typedEmail || null;
  if (email && (email.length > 254 || !EMAIL.test(email))) {
    if (user) email = null;
    else return { error: "That email address doesn't look right. You can also leave it empty.", values };
  }

  const supabase = await createClient();
  // No .select() afterwards: visitors are allowed to add feedback but not read it.
  const { error } = await supabase.from("feedback").insert({
    user_id: user?.id ?? null,
    email,
    topic: "paid",
    message,
  });
  if (error) {
    console.error("Saving feedback failed:", error.message);
    return { error: "Sorry, your message couldn't be sent. Please try again later.", values };
  }
  return { ok: true };
}
