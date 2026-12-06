import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOut } from "@/app/auth/actions";
import { getCurrentUser } from "@/lib/profile";
import { AvatarUpload } from "./avatar-upload";
import { ProfileForm } from "./profile-form";

export const metadata = { title: "Your account" };

// Reads the signed-in user, which is request-time data, so it sits inside <Suspense>.
async function AccountDetails() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  if (!user.profile) {
    return (
      <p className="text-red-600">
        Your profile couldn&apos;t be loaded. Please sign out and in again.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      <p className="text-sm text-zinc-600">
        Signed in as <strong>{user.email}</strong>
        {user.profile.role === "author" && " · Author"}
      </p>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Picture</h2>
        <AvatarUpload userId={user.id} currentPath={user.profile.avatar_path} />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Profile</h2>
        <ProfileForm profile={user.profile} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Security</h2>
        <Link href="/update-password" className="text-sm underline">
          Change password
        </Link>
        <form action={signOut}>
          <button type="submit" className="rounded border border-zinc-300 px-4 py-2 text-sm">
            Sign out
          </button>
        </form>
      </section>
    </div>
  );
}

export default function AccountPage() {
  return (
    <main className="mx-auto w-full max-w-lg p-8">
      <h1 className="mb-6 text-2xl font-bold">Your account</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <AccountDetails />
      </Suspense>
    </main>
  );
}
