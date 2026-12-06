import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { sendPasswordReset } from "@/app/auth/actions";

export const metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <main className="mx-auto w-full max-w-sm p-8">
      <h1 className="mb-2 text-2xl font-bold">Reset your password</h1>
      <p className="mb-6 text-sm text-zinc-600">
        Enter your email and we&apos;ll send you a link to choose a new password.
      </p>
      <AuthForm
        action={sendPasswordReset}
        submitLabel="Send reset link"
        pendingLabel="Sending…"
        fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]}
      />
      <p className="mt-6 text-sm">
        <Link href="/login" className="underline">
          Back to sign in
        </Link>
      </p>
    </main>
  );
}
