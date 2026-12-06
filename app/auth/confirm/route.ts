import { type NextRequest } from "next/server";
import { handleEmailLink } from "@/lib/supabase/email-link";

// Sign-up confirmation and magic-link emails open this route.
export async function GET(request: NextRequest) {
  return handleEmailLink(request, "/account");
}
