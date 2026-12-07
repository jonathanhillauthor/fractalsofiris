import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { Notice, Page } from "@/components/site/page";
import { TextLink } from "@/components/site/text-link";
import { Card } from "@/components/ui/card";
import { sendMagicLink, signInWithPassword } from "@/app/auth/actions";

export const metadata = { title: "Sign in" };

// Shows an error passed in the address, e.g. from an expired email link.
// Reading the address is request-time data, so it sits inside <Suspense>.
async function LinkError({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { error } = await searchParams;
  if (typeof error !== "string") return null;
  return (
    <Notice tone="error" role="alert" className="mb-6">
      {error}
    </Notice>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Page title="Sign in" width="sm">
      <Suspense fallback={null}>
        <LinkError searchParams={searchParams} />
      </Suspense>

      <Card className="flex flex-col gap-4 p-6">
        <AuthForm
          action={signInWithPassword}
          idPrefix="password"
          submitLabel="Sign in"
          pendingLabel="Signing in…"
          fields={[
            { name: "email", label: "Email", type: "email", autoComplete: "email" },
            { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
          ]}
        />
        <p className="type-body-medium">
          <TextLink href="/forgot-password">Forgot your password?</TextLink>
        </p>
      </Card>

      <Card className="mt-6 flex flex-col gap-4 p-6">
        <div>
          <h2 className="type-title-large">Or get a sign-in link by email</h2>
          <p className="mt-1 type-body-medium text-on-surface-variant">
            No password needed. We&apos;ll email you a link.
          </p>
        </div>
        <AuthForm
          action={sendMagicLink}
          idPrefix="magic"
          submitLabel="Email me a link"
          pendingLabel="Sending…"
          fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]}
        />
      </Card>

      <p className="mt-8 type-body-medium text-on-surface-variant">
        New here? <TextLink href="/signup">Create a free account</TextLink>
      </p>
    </Page>
  );
}
