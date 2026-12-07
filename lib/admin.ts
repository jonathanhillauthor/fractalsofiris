import "server-only";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

export type ActionState = { error?: string; message?: string };

/**
 * For admin pages: shows "page not found" unless the admin is signed in.
 */
export async function requireAdminPage() {
  const user = await getCurrentUser();
  if (!user?.isAdmin) notFound();
  return user;
}

/**
 * For admin Server Actions: re-checks on every call (never trust the page that
 * sent the form) and returns a database client acting as the admin. The
 * database's row-level security checks again on every query.
 */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user?.isAdmin) throw new Error("Only the admin can do that.");
  return { user, supabase: await createClient() };
}

/** Reads a trimmed text field from a form. */
export function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

/** Friendlier wording for common database errors. */
export function dbMessage(error: { code?: string; message: string }) {
  if (error.code === "23505") return "That web address (slug) is already used. Please choose another.";
  if (error.code === "23514") return "Some of the values aren't allowed (too long, or in the wrong format).";
  if (error.code === "42501") return "You don't have permission to do that.";
  return error.message;
}
