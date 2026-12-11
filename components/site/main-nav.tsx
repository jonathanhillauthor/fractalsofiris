"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActivePath } from "@/components/ui/nav-drawer";
import { cn } from "@/lib/cn";
import { NAV_LINKS, type NavLinkItem } from "./nav-links";

// Wide-screen navigation links in the top bar (the drawer replaces it on phones).
export function MainNav({ links }: { links: NavLinkItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main">
      <ul className="flex items-center gap-1">
        {links.map((link) => {
          const active = isActivePath(pathname, link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "state-layer inline-flex h-10 items-center rounded-full px-4 type-label-large whitespace-nowrap",
                  active ? "bg-secondary-container text-on-secondary-container" : "text-on-surface-variant",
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

// Same links without the "current page" highlight, shown for a moment while
// the address is read (it isn't known when the page is prebuilt).
export function MainNavFallback() {
  return (
    <nav aria-label="Main">
      <ul className="flex items-center gap-1">
        {NAV_LINKS.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="state-layer inline-flex h-10 items-center rounded-full px-4 type-label-large whitespace-nowrap text-on-surface-variant"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
