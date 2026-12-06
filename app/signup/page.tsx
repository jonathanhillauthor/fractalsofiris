import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { signUp } from "@/app/auth/actions";

export const metadata = { title: "Create an account" };

export default function SignUpPage() {
  return (
    <main className="mx-auto w-full max-w-sm p-8">
      <h1 className="mb-6 text-2xl font-bold">Create an account</h1>
      <AuthForm
        action={signUp}
        submitLabel="Sign up"
        pendingLabel="Creating account…"
        fields={[
          { name: "display_name", label: "Display name (optional, shown publicly)", required: false, maxLength: 50, autoComplete: "nickname" },
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "password", label: "Password (at least 8 characters)", type: "password", minLength: 8, autoComplete: "new-password" },
        ]}
      />
      <p className="mt-6 text-sm">
        Already have an account?{" "}
        <Link href="/login" className="underline">
          Sign in
        </Link>
      </p>
    </main>
  );
}
