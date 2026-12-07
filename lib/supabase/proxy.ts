import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Pages that require a signed-in user. Everything else is public.
const PROTECTED_PATHS = ["/account", "/update-password"];

// Runs before every page request (see proxy.ts). It refreshes the visitor's
// login session cookies so they stay signed in, and sends signed-out visitors
// away from protected pages. Based on Supabase's official Next.js example.
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  // Create a new client on every request; never share one between requests.
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
          // Cache headers that stop CDNs from caching (and leaking) a user's session.
          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value),
          );
        },
      },
    },
  );

  // Don't put code between createServerClient and getClaims(): it refreshes the
  // session, and skipping it can randomly sign users out.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  const path = request.nextUrl.pathname;
  const isProtected = PROTECTED_PATHS.some((p) => path === p || path.startsWith(`${p}/`));

  if (!user && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    const redirect = NextResponse.redirect(url);
    // Keep any refreshed/cleared cookies when redirecting.
    supabaseResponse.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  // The admin area answers "page not found" to everyone but the admin, so it
  // doesn't even reveal that it exists. (Also checked in app/admin/layout.tsx,
  // in every admin Server Action, and by the database's row-level security.)
  const isAdminPath = path === "/admin" || path.startsWith("/admin/");
  if (isAdminPath) {
    let isAdmin = false;
    if (user) {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.sub).maybeSingle();
      isAdmin = profile?.role === "author";
    }
    if (!isAdmin) {
      const url = request.nextUrl.clone();
      url.pathname = "/_admin-not-found";
      const notFound = NextResponse.rewrite(url, { status: 404 });
      supabaseResponse.cookies.getAll().forEach((cookie) => notFound.cookies.set(cookie));
      return notFound;
    }
  }

  // Must return supabaseResponse as-is so the browser and server stay in sync.
  return supabaseResponse;
}
