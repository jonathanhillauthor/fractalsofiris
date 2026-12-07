import { BookCheck, FilePen, Inbox, Users, Vote } from "lucide-react";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { AdminHeader } from "@/components/admin/admin-header";
import { LoadingCards } from "@/components/site/loading";
import { SetupNeeded } from "@/components/site/setup-needed";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getAdminStats } from "@/lib/data/admin";
import { loadOrNull } from "@/lib/data/errors";

export const metadata = { title: "Dashboard" };

function Stat({ icon, label, value, href }: { icon: ReactNode; label: string; value: number; href: string }) {
  return (
    <Card variant="elevated" className="relative flex items-center gap-4 p-5">
      <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-lg bg-secondary-container text-on-secondary-container">
        {icon}
      </span>
      <div>
        <p className="type-display-small">{value}</p>
        <Link href={href} className="type-label-large text-on-surface-variant after:absolute after:inset-0 hover:underline">
          {label}
        </Link>
      </div>
    </Card>
  );
}

async function Stats() {
  const stats = await loadOrNull(getAdminStats);
  if (!stats) return <SetupNeeded />;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li><Stat icon={<Users />} label="Accounts" value={stats.accounts} href="/admin" /></li>
      <li><Stat icon={<BookCheck />} label="Published stories" value={stats.publishedStories} href="/admin/stories" /></li>
      <li><Stat icon={<FilePen />} label="Drafts" value={stats.draftStories} href="/admin/stories" /></li>
      <li><Stat icon={<Inbox />} label="Unread feedback" value={stats.unreadFeedback} href="/admin/feedback" /></li>
      <li><Stat icon={<Vote />} label="Open polls" value={stats.openPolls} href="/admin/polls" /></li>
    </ul>
  );
}

export default function AdminDashboard() {
  return (
    <>
      <AdminHeader
        title="Dashboard"
        description="Everything on the site that you can change without code."
        actions={<LinkButton href="/admin/stories/new">New story</LinkButton>}
      />
      <Suspense fallback={<LoadingCards count={2} />}>
        <Stats />
      </Suspense>
    </>
  );
}
