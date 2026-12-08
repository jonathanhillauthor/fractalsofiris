import { AuthForm } from "@/components/auth-form";
import { Page } from "@/components/site/page";
import { TextLink } from "@/components/site/text-link";
import { Card } from "@/components/ui/card";
import { updatePassword } from "@/app/auth/actions";

export const metadata = { title: "Choose a new password" };

// Reached from a password-reset email, or from /account. Signed-out visitors
// are sent to /login by proxy.ts.
export default function UpdatePasswordPage() {
  return (
    <Page title="Choose a new password" width="sm">
      <Card className="p-6">
        <AuthForm
          action={updatePassword}
          submitLabel="Save new password"
          pendingLabel="Saving…"
          fields={[
            { name: "password", label: "New password (at least 8 characters)", type: "password", minLength: 8, autoComplete: "new-password" },
            { name: "confirm_password", label: "Repeat new password", type: "password", minLength: 8, autoComplete: "new-password" },
          ]}
        />
      </Card>
      <p className="mt-6 type-body-medium">
        <TextLink href="/account">Go to your account</TextLink>
      </p>
    </Page>
  );
}
