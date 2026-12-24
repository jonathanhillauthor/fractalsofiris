import { Archive, Inbox, Mail, MailOpen, Trash2 } from "lucide-react";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin/admin-header";
import { ActionButton, ConfirmButton } from "@/components/admin/confirm-button";
import { EmptyState } from "@/components/library/empty-state";
import { LoadingCards } from "@/components/site/loading";
import { SetupNeeded } from "@/components/site/setup-needed";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { loadOrNull } from "@/lib/data/errors";
import { getFeedback, type FeedbackWithName } from "@/lib/data/feedback";
import { formatDateTime } from "@/lib/format";
import { deleteFeedback, setFeedbackStatus } from "./actions";

export const metadata = { title: "Feedback" };

function FeedbackItem({ item }: { item: FeedbackWithName }) {
  const isNew = item.status === "new";
  return (
    <Card variant={isNew ? "elevated" : "outlined"} className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 type-label-large text-on-surface-variant">
        {isNew && <span className="rounded-xs bg-primary px-2 py-0.5 text-on-primary">New</span>}
        <span>{formatDateTime(item.created_at)}</span>
        {item.accountName && <span className="text-on-surface">{item.accountName}</span>}
        <span>
          {item.email ? (
            <a href={`mailto:${item.email}`} className="text-primary underline underline-offset-2">
              {item.email}
            </a>
          ) : item.user_id ? (
            "A signed-in fan"
          ) : (
            "A visitor (no email)"
          )}
        </span>
      </div>
      <p className={cn("whitespace-pre-wrap type-body-large", isNew && "font-medium")}>{item.message}</p>
      <div className="flex flex-wrap gap-1">
        {item.status !== "read" && (
          <ActionButton action={setFeedbackStatus} fields={{ id: item.id, status: "read" }} icon={<MailOpen size={18} />}>
            Mark read
          </ActionButton>
        )}
        {item.status !== "new" && (
          <ActionButton action={setFeedbackStatus} fields={{ id: item.id, status: "new" }} icon={<Mail size={18} />}>
            Mark unread
          </ActionButton>
        )}
        {item.status !== "archived" && (
          <ActionButton action={setFeedbackStatus} fields={{ id: item.id, status: "archived" }} icon={<Archive size={18} />}>
            Archive
          </ActionButton>
        )}
        <ConfirmButton action={deleteFeedback} fields={{ id: item.id }} label="Delete" icon={<Trash2 size={18} />} title="Delete this message?">
          <p>It will be removed for good. Archiving keeps it out of the way instead.</p>
        </ConfirmButton>
      </div>
    </Card>
  );
}

function List({ items }: { items: FeedbackWithName[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item.id}>
          <FeedbackItem item={item} />
        </li>
      ))}
    </ul>
  );
}

async function FeedbackInbox() {
  const feedback = await loadOrNull(getFeedback);
  if (!feedback) return <SetupNeeded />;
  const inbox = feedback.filter((f) => f.status !== "archived");
  const archived = feedback.filter((f) => f.status === "archived");

  return (
    <div className="flex flex-col gap-8">
      {inbox.length === 0 ? (
        <EmptyState icon={<Inbox size={32} />} title="No messages">
          Messages sent from the Subscribe page (&ldquo;What would you like to see when you become a Fractal?&rdquo;) appear here.
        </EmptyState>
      ) : (
        <List items={inbox} />
      )}
      {archived.length > 0 && (
        <details className="group">
          <summary className="cursor-pointer rounded-xs type-title-medium text-on-surface-variant">
            Archived ({archived.length})
          </summary>
          <div className="mt-4">
            <List items={archived} />
          </div>
        </details>
      )}
    </div>
  );
}

export default function AdminFeedbackPage() {
  return (
    <>
      <AdminHeader title="Feedback" description="Messages from the Subscribe page. Newest first." />
      <Suspense fallback={<LoadingCards />}>
        <FeedbackInbox />
      </Suspense>
    </>
  );
}
