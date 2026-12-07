import "server-only";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Turns off notification emails for whoever owns this token (each email has
 * the recipient's own token). No sign-in needed. Returns false for an
 * unknown or malformed token.
 */
export async function unsubscribeByToken(token: string) {
  if (!UUID.test(token)) return false;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("unsubscribe_email", { token });
  if (error) {
    console.error("Unsubscribe failed:", error.message);
    return false;
  }
  return data === true;
}
