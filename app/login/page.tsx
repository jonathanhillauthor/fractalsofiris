import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { sendMagicLink, signInWithPassword } from "@/app/auth/actions";

export const metadata = { title: "Sign in" };

// Shows an error passed in the address, e.g. from an expired email link.
// Reading the address is request-time data, so it sits inside <Suspense>.
async function LinkError({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { error } = await searchParams;
  if (typeof error !== "string") return null;
  return (
    <p role="alert" className="mb-6 rounded bg-red-50 p-3 text-sm text-red-700">
      {error}
    </p>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto w-full max-w-sm p-8">
      <h1 className="mb-6 text-2xl font-bold">Sign in</h1>
      <Suspense fallback={null}>
        <LinkError searchParams={searchParams} />
      </Suspense>

      <AuthForm
        action={signInWithPassword}
        submitLabel="Sign in"
        pendingLabel="Signing in…"
        fields={[
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
        ]}
      />
      <p className="mt-3 text-sm">
        <Link href="/forgot-password" className="underline">
          Forgot your password?
        </Link>
      </p>

      <hr className="my-8 border-zinc-200" />

      <h2 className="mb-2 text-lg font-semibold">Or get a sign-in link by email</h2>
      <p className="mb-4 text-sm text-zinc-600">No password needed. We&apos;ll email you a link.</p>
      <AuthForm
        action={sendMagicLink}
        submitLabel="Email me a link"
        pendingLabel="Sending…"
        fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]}
      />

      <p className="mt-8 text-sm">
        New here?{" "}
        <Link href="/signup" className="underline">
          Create an account
        </Link>
      </p>
    </main>
  );
}
