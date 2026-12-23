import { BookOpen, Megaphone, Trash2, Vote } from "lucide-react";
import { connection } from "next/server";
import { Suspense } from "react";
import { ActionForm } from "@/components/admin/action-form";
import { AdminHeader } from "@/components/admin/admin-header";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { EmptyState } from "@/components/library/empty-state";
import { LoadingCards } from "@/components/site/loading";
import { Notice } from "@/components/site/page";
import { SetupNeeded } from "@/components/site/setup-needed";
import { Card } from "@/components/ui/card";
import { Checkbox, TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/cn";
import { getSentNotifications } from "@/lib/data/admin";
import { loadOrNull } from "@/lib/data/errors";
import { emailConfig } from "@/lib/email";
import { formatDateTime } from "@/lib/format";
import { kitBroadcastConfig, kitConfig } from "@/lib/kit";
import { deleteNotification, sendAnnouncement } from "./actions";

export const metadata = { title: "Notifications" };

const KIND = {
  story: { icon: BookOpen, label: "Story" },
  poll: { icon: Vote, label: "Poll" },
  announcement: { icon: Megaphone, label: "Announcement" },
} as const;

const STATUS = {
  sent: { label: "Sent", style: "bg-secondary-container text-on-secondary-container" },
  partial: { label: "Partly sent", style: "bg-tertiary-container text-on-tertiary-container" },
  failed: { label: "Failed", style: "bg-error-container text-on-error-container" },
  skipped: { label: "Skipped (email not set up)", style: "bg-surface-container-highest text-on-surface-variant" },
} as const;

async function EmailSetupNotice() {
  // Read the setting when the page is requested, not when the site is built.
  await connection();
  const broadcast = kitBroadcastConfig();
  if (kitConfig() && broadcast) {
    return (
      <Notice>
        Emails go out through Kit. When you notify subscribers, the site creates the email in Kit
        {broadcast.mode === "draft"
          ? " as a draft: open Kit → Broadcasts, check it and click Send."
          : ` and Kit sends it about ${broadcast.delayMinutes} minutes later. To change or cancel it, use Kit → Broadcasts before then.`}
      </Notice>
    );
  }
  if (kitConfig()) {
    return (
      <Notice>
        Story emails are sent from Kit. Notifications here appear on the site only, so after publishing, write the email
        in Kit (Send → Broadcasts). New accounts that want story emails are added to Kit automatically.
      </Notice>
    );
  }
  if (emailConfig()) return null;
  return (
    <Notice>
      Email isn&apos;t set up yet (no <code>RESEND_API_KEY</code>), so notifications only appear on the site. Each skipped
      email is listed below. The setup steps are in the whole-site report.
    </Notice>
  );
}

function AnnouncementForm() {
  return (
    <Card variant="filled" className="p-5">
      <h2 className="mb-4 type-title-large">Send an announcement</h2>
      <ActionForm action={sendAnnouncement} submitLabel="Send" pendingLabel="Sending…">
        <TextField id="ann-title" name="title" label="Title" maxLength={200} required />
        <TextField id="ann-body" name="body" label="Message (optional)" multiline rows={3} maxLength={1000} />
        <TextField id="ann-link" name="link" label="Link (optional)" placeholder="/library" supportingText="A page on this site, e.g. /library or /polls" />
        <Checkbox name="email" label="Also send it by email" supportingText="To everyone who hasn't turned emails off." defaultChecked />
      </ActionForm>
    </Card>
  );
}

async function SentList() {
  const sent = await loadOrNull(getSentNotifications);
  if (!sent) return <SetupNeeded />;
  if (sent.length === 0) {
    return (
      <EmptyState icon={<Megaphone size={32} />} title="Nothing sent yet">
        Notifications appear here when you publish a story or open a poll with &ldquo;Notify subscribers&rdquo; ticked, or send an
        announcement.
      </EmptyState>
    );
  }
  return (
    <section aria-labelledby="sent-heading" className="flex flex-col gap-3">
      <h2 id="sent-heading" className="type-title-large">Sent (newest first)</h2>
      <ul className="flex flex-col gap-3">
        {sent.map((n) => {
          const kind = KIND[n.kind];
          const Icon = kind.icon;
          return (
            <li key={n.id}>
              <Card className="flex flex-col gap-3 p-5">
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
                    <Icon size={20} />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="type-label-medium text-on-surface-variant">
                      {kind.label} · {formatDateTime(n.created_at)}
                      {n.link && <> · {n.link}</>}
                    </p>
                    <p className="type-title-medium">{n.title}</p>
                    {n.body && <p className="type-body-medium text-on-surface-variant">{n.body}</p>}
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 type-body-medium">
                  {!n.email_requested ? (
                    <p className="text-on-surface-variant">On the site only (no email).</p>
                  ) : n.emails.length === 0 ? (
                    <p className="text-on-surface-variant">Email requested; no log entry.</p>
                  ) : (
                    n.emails.map((log) => (
                      <div key={log.id} className="flex flex-wrap items-center gap-2">
                        <span className={cn("rounded-sm px-2 py-0.5 type-label-medium", STATUS[log.status].style)}>{STATUS[log.status].label}</span>
                        <span className="text-on-surface-variant">
                          {log.sent} of {log.recipients} {log.recipients === 1 ? "email" : "emails"} · {formatDateTime(log.created_at)}
                        </span>
                        {log.error && log.status !== "skipped" && (
                          <span className="w-full break-words type-body-small text-error">{log.error}</span>
                        )}
                      </div>
                    ))
                  )}
                </div>
                <div>
                  <ConfirmButton action={deleteNotification} fields={{ id: n.id }} label="Remove" icon={<Trash2 size={18} />} title="Remove this notification?" confirmLabel="Remove">
                    <p>It disappears from everyone&apos;s bell and popup. Emails that were already sent can&apos;t be recalled.</p>
                  </ConfirmButton>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function AdminNotificationsPage() {
  return (
    <>
      <AdminHeader title="Notifications" description="What subscribers have been told, and whether the emails went out." />
      <div className="flex flex-col gap-8">
        <Suspense fallback={null}>
          <EmailSetupNotice />
        </Suspense>
        <AnnouncementForm />
        <Suspense fallback={<LoadingCards />}>
          <SentList />
        </Suspense>
      </div>
    </>
  );
}
