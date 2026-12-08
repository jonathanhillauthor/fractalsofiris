import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOut } from "@/app/auth/actions";
import { Notice, Page } from "@/components/site/page";
import { LinkButton, Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/profile";
import { AvatarUpload } from "./avatar-upload";
import { NotificationSettings } from "./notification-settings";
import { ProfileForm } from "./profile-form";

export const metadata = { title: "Your account" };

function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <Card id={id} className="flex scroll-mt-24 flex-col gap-4 p-6">
      <h2 className="type-title-large">{title}</h2>
      {children}
    </Card>
  );
}

// Reads the signed-in user, which is request-time data, so it sits inside <Suspense>.
async function AccountDetails() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  if (!user.profile) {
    return (
      <Notice tone="error" role="alert">
        Your profile couldn&apos;t be loaded. Please sign out and in again.
      </Notice>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="type-body-medium text-on-surface-variant">
        Signed in as <strong className="text-on-surface">{user.email}</strong>
        {user.isAdmin && " · Author (admin)"}
      </p>

      <Section title="Picture">
        <AvatarUpload userId={user.id} currentPath={user.profile.avatar_path} />
      </Section>

      <Section title="Profile">
        <ProfileForm profile={user.profile} />
      </Section>

      <Section title="Notifications" id="notifications">
        <NotificationSettings emailNotifications={user.profile.email_notifications} />
      </Section>

      <Section title="Security">
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/update-password" variant="outlined">
            Change password
          </LinkButton>
          <form action={signOut}>
            <Button type="submit" variant="text">
              Sign out
            </Button>
          </form>
        </div>
      </Section>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Page title="Your account" width="md">
      <Suspense fallback={<p className="type-body-medium text-on-surface-variant">Loading…</p>}>
        <AccountDetails />
      </Suspense>
    </Page>
  );
}
