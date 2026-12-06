import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/profile";

// The right-hand side depends on who's signed in (request-time data), so it
// streams in inside <Suspense>; the rest of the header is static.
async function AccountLink() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Link href="/login" className="underline">
        Sign in
      </Link>
    );
  }
  return (
    <Link href="/account" className="underline">
      {user.profile?.display_name || "Your account"}
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
      <Link href="/" className="font-semibold">
        Fractals of Iris
      </Link>
      <nav className="text-sm">
        <Suspense fallback={<span className="text-zinc-400">…</span>}>
          <AccountLink />
        </Suspense>
      </nav>
    </header>
  );
}
