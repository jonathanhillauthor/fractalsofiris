import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { updatePassword } from "@/app/auth/actions";

export const metadata = { title: "Choose a new password" };

// Reached from a password-reset email, or from /account. Signed-out visitors
// are sent to /login by proxy.ts.
export default function UpdatePasswordPage() {
  return (
    <main className="mx-auto w-full max-w-sm p-8">
      <h1 className="mb-6 text-2xl font-bold">Choose a new password</h1>
      <AuthForm
        action={updatePassword}
        submitLabel="Save new password"
        pendingLabel="Saving…"
        fields={[
          { name: "password", label: "New password (at least 8 characters)", type: "password", minLength: 8, autoComplete: "new-password" },
          { name: "confirm_password", label: "Repeat new password", type: "password", minLength: 8, autoComplete: "new-password" },
        ]}
      />
      <p className="mt-6 text-sm">
        <Link href="/account" className="underline">
          Go to your account
        </Link>
      </p>
    </main>
  );
}
