"use server";

// Server Actions for signing up, in and out. They run on the server when a
// form is submitted, so passwords never pass through any code of ours in the browser
// beyond the form itself.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { syncToKit } from "@/lib/kit-sync";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; message?: string };

// The site's own address (http://localhost:3000 locally, the vercel.app
// address in production), used to build links in emails.
async function siteOrigin() {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return `${proto}://${host}`;
}

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = field(formData, "email");
  const password = String(formData.get("password") ?? "");
  const displayName = field(formData, "display_name");

  if (!email || !password) return { error: "Please enter an email and a password." };
  if (displayName.length > 50) return { error: "Display name must be 50 characters or fewer." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${await siteOrigin()}/auth/confirm`,
      data: displayName ? { display_name: displayName } : undefined,
    },
  });
  if (error) return { error: error.message };

  return {
    message:
      "Check your email for a confirmation link. Once you've clicked it, you're signed in.",
  };
}

export async function signInWithPassword(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = field(formData, "email");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Please enter your email and password." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };

  // Also covers people whose confirmation link couldn't sign them in.
  await syncToKit(supabase, data.user);

  redirect("/account");
}

export async function sendMagicLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = field(formData, "email");
  if (!email) return { error: "Please enter your email." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      // Magic links only sign in existing accounts; new fans use /signup.
      shouldCreateUser: false,
      emailRedirectTo: `${await siteOrigin()}/auth/confirm`,
    },
  });
  // Show rate-limit problems, but otherwise don't reveal whether an account exists.
  if (error?.status === 429) return { error: error.message };
  if (error) console.error("Magic link error:", error.message);

  return { message: "If there's an account for that email, a sign-in link is on its way." };
}

export async function sendPasswordReset(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = field(formData, "email");
  if (!email) return { error: "Please enter your email." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteOrigin()}/auth/reset`,
  });
  if (error?.status === 429) return { error: error.message };
  if (error) console.error("Password reset error:", error.message);

  return { message: "If there's an account for that email, a reset link is on its way." };
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm_password") ?? "");
  if (!password) return { error: "Please enter a new password." };
  if (password !== confirm) return { error: "The passwords don't match." };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };

  return { message: "Your password has been changed." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
