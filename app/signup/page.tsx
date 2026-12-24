import { AuthForm } from "@/components/auth-form";
import { Page } from "@/components/site/page";
import { TextLink } from "@/components/site/text-link";
import { Card } from "@/components/ui/card";
import { signUp } from "@/app/auth/actions";

export const metadata = { title: "Create an account" };

export default function SignUpPage() {
  return (
    <Page
      title="Create a free account"
      description="Read free-account stories, vote in polls, and hear about new stories first."
      width="sm"
    >
      <Card className="p-6">
        <AuthForm
          action={signUp}
          submitLabel="Sign up"
          pendingLabel="Creating account…"
          fields={[
            { name: "display_name", label: "Account name (optional, only visible to you and the author)", required: false, maxLength: 50, autoComplete: "nickname" },
            { name: "email", label: "Email", type: "email", autoComplete: "email" },
            { name: "password", label: "Password (at least 8 characters)", type: "password", minLength: 8, autoComplete: "new-password" },
          ]}
        />
      </Card>
      <p className="mt-6 type-body-medium text-on-surface-variant">
        Already have an account? <TextLink href="/login">Sign in</TextLink>
      </p>
    </Page>
  );
}
