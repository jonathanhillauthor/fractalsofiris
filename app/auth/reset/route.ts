import { type NextRequest } from "next/server";
import { handleEmailLink } from "@/lib/supabase/email-link";

// Password-reset emails open this route; it signs the user in and sends them
// to choose a new password.
export async function GET(request: NextRequest) {
  return handleEmailLink(request, "/update-password");
}
