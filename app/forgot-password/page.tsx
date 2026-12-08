import { AuthForm } from "@/components/auth-form";
import { Page } from "@/components/site/page";
import { TextLink } from "@/components/site/text-link";
import { Card } from "@/components/ui/card";
import { sendPasswordReset } from "@/app/auth/actions";

export const metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <Page
      title="Reset your password"
      description="Enter your email and we'll send you a link to choose a new password."
      width="sm"
    >
      <Card className="p-6">
        <AuthForm
          action={sendPasswordReset}
          submitLabel="Send reset link"
          pendingLabel="Sending…"
          fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]}
        />
      </Card>
      <p className="mt-6 type-body-medium">
        <TextLink href="/login">Back to sign in</TextLink>
      </p>
    </Page>
  );
}
