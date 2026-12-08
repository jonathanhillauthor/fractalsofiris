"use client";

import { Bell, BookOpen, Megaphone, Vote } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { markNotificationsSeen } from "@/app/notifications/actions";
import { Badge } from "@/components/ui/badge";
import { Button, IconButton } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import type { NotificationItem } from "@/lib/data/notifications";
import { formatDateTime } from "@/lib/format";

const KIND_ICON = { story: BookOpen, poll: Vote, announcement: Megaphone } as const;
const KIND_LABEL = { story: "Story", poll: "Poll", announcement: "News" } as const;

/**
 * The bell in the header, plus the popup that opens by itself when the
 * signed-in person has unread notifications. Closing it marks them seen.
 */
export function NotificationCenter({ items, unreadCount }: { items: NotificationItem[]; unreadCount: number }) {
  // Opens straight away on page load when something is unread.
  const [open, setOpen] = useState(unreadCount > 0);
  const [, startTransition] = useTransition();
  const unread = items.filter((i) => i.unread);
  // The popup on load shows only what's new; the bell shows the recent list.
  const [onlyNew, setOnlyNew] = useState(unreadCount > 0);
  const shown = onlyNew ? unread : items;

  function close() {
    setOpen(false);
    if (unread.length) startTransition(() => markNotificationsSeen(unread.map((i) => i.id)));
  }

  return (
    <>
      <span className="relative inline-flex">
        <IconButton
          label={unreadCount ? `Notifications (${unreadCount} unread)` : "Notifications"}
          onClick={() => {
            setOnlyNew(false);
            setOpen(true);
          }}
        >
          <Bell size={22} aria-hidden="true" />
        </IconButton>
        {unreadCount > 0 && <Badge count={unreadCount} className="pointer-events-none absolute top-1 right-1" />}
      </span>
      <Dialog
        open={open}
        onClose={close}
        title={onlyNew ? "What's new" : "Notifications"}
        actions={<Button variant="text" onClick={close}>{onlyNew ? "Got it" : "Close"}</Button>}
      >
        {shown.length === 0 ? (
          <p className="py-4">Nothing yet. You&apos;ll hear about new stories, polls and news here.</p>
        ) : (
          <ul className="-mx-2 flex flex-col">
            {shown.map((n) => {
              const Icon = KIND_ICON[n.kind];
              const content = (
                <>
                  <span aria-hidden="true" className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
                    <Icon size={20} />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="type-label-medium text-on-surface-variant">
                      {KIND_LABEL[n.kind]} · {formatDateTime(n.createdAt)}
                      {n.unread && !onlyNew && <span className="ml-1.5 text-primary">· New</span>}
                    </span>
                    <span className={cn("type-title-medium text-on-surface", n.link && "group-hover:underline")}>{n.title}</span>
                    {n.body && <span className="type-body-medium text-on-surface-variant">{n.body}</span>}
                  </span>
                </>
              );
              return (
                <li key={n.id}>
                  {n.link ? (
                    <Link href={n.link} onClick={close} className="group state-layer flex gap-3 rounded-md p-2">
                      {content}
                    </Link>
                  ) : (
                    <div className="flex gap-3 p-2">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Dialog>
    </>
  );
}
