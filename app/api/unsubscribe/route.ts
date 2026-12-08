import type { NextRequest } from "next/server";
import { unsubscribeByToken } from "@/lib/unsubscribe";

// One-click unsubscribe (RFC 8058): mail apps such as Gmail show their own
// "Unsubscribe" button and post here. People clicking the link in the email
// go to the /unsubscribe page instead.
export async function POST(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") ?? "";
  const ok = await unsubscribeByToken(token);
  return new Response(ok ? "Unsubscribed" : "Unknown link", { status: ok ? 200 : 404 });
}
