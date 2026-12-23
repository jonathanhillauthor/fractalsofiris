import { type EmailOtpType, type User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { after, type NextRequest } from "next/server";
import { addToKit, kitConfig } from "@/lib/kit";
import { createClient } from "@/lib/supabase/server";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

// Once someone has confirmed their email (or signed in from an email link),
// make sure Kit has them if they want story emails (decision 0030). Runs after
// the redirect is sent, so it never slows the sign-in down.
async function syncToKit(supabase: ServerClient, user: User | null) {
  if (!kitConfig() || !user?.email) return;
  const { data } = await supabase
    .from("profiles")
    .select("email_notifications, display_name")
    .eq("id", user.id)
    .maybeSingle();
  if (!data?.email_notifications) return;
  const email = user.email;
  const name = data.display_name;
  after(() => addToKit(email, name));
}

// Shared by the routes that email links open (/auth/confirm and /auth/reset).
// Turns the one-time token in the link into a signed-in session, then sends
// the visitor to `destination`.
//
// Two link styles are supported:
// - token_hash + type: from our customised email templates; works on any device.
// - code: from Supabase's default templates; only works in the same browser
//   that started the sign-up / sign-in.
export async function handleEmailLink(request: NextRequest, destination: string) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");

  const supabase = await createClient();
  let errorMessage = "That link is invalid or has expired. Please try again.";

  if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      if (type !== "recovery") await syncToKit(supabase, data.user);
      redirect(type === "recovery" ? "/update-password" : destination);
    }
    errorMessage = error.message;
  } else if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (destination !== "/update-password") await syncToKit(supabase, data.user);
      redirect(destination);
    }
    // Usually means the link was opened in a different browser or device from
    // the one that asked for it (the default email templates require the same one).
    console.error("Email link code exchange failed:", error.message);
    errorMessage =
      "We couldn't sign you in from that link. If you were confirming a new account, " +
      "your email is now confirmed, so just sign in below. Otherwise, open the link in " +
      "the same browser you requested it from, or request a new one.";
  }

  redirect(`/login?error=${encodeURIComponent(errorMessage)}`);
}
