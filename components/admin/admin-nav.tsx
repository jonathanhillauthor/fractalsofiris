"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/stories", label: "Stories" },
  { href: "/admin/storylines", label: "Storylines" },
  { href: "/admin/worlds", label: "Worlds" },
  { href: "/admin/excerpts", label: "Home excerpts" },
  { href: "/admin/polls", label: "Polls" },
  { href: "/admin/notifications", label: "Notifications" },
  { href: "/admin/feedback", label: "Feedback" },
];

// Tabs across the top of every admin page (scrolls sideways on phones).
export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin sections" className="-mx-4 mb-8 border-b border-outline-variant sm:mx-0">
      <ul className="flex gap-1 overflow-x-auto px-4 sm:px-0">
        {LINKS.map((link) => {
          const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
          return (
            <li key={link.href} className="shrink-0">
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "state-layer relative inline-flex h-12 items-center px-4 type-title-small whitespace-nowrap",
                  active
                    ? "text-primary after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:rounded-t-full after:bg-primary"
                    : "text-on-surface-variant",
                )}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function AdminNavFallback() {
  return <div className="mb-8 h-12 border-b border-outline-variant" aria-hidden="true" />;
}
