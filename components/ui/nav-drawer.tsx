"use client";

import { Menu as MenuIcon, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./button";

export type NavLink = { href: string; label: string; icon?: ReactNode };

// True when `pathname` is `href` or a page inside it (Home only matches "/").
export function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

// Material 3 modal navigation drawer for small screens. Opens from the menu
// button, slides in from the left, closes on Escape, backdrop click or navigation.
export function NavDrawer({ links, title, footer }: { links: NavLink[]; title: string; footer?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);

  // Close after navigating (adjusting state during render, per React docs).
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      <IconButton label="Open navigation menu" onClick={() => setOpen(true)} aria-expanded={open}>
        <MenuIcon size={24} aria-hidden="true" />
      </IconButton>
      <dialog
        ref={ref}
        aria-label="Navigation"
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === ref.current && setOpen(false)}
        className="m-0 h-dvh max-h-dvh w-[min(360px,85vw)] max-w-none rounded-r-lg bg-surface-container-low p-0 text-on-surface shadow-e1"
      >
        <div className="flex h-full flex-col p-3">
          <div className="flex items-center justify-between py-2 pl-4">
            <span className="type-title-small text-on-surface-variant">{title}</span>
            <IconButton label="Close navigation menu" onClick={() => setOpen(false)}>
              <X size={24} aria-hidden="true" />
            </IconButton>
          </div>
          <nav aria-label="Main">
            <ul className="flex flex-col gap-1">
              {links.map((link) => {
                const active = isActivePath(pathname, link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "state-layer flex h-14 items-center gap-3 rounded-full px-4 type-label-large",
                        active ? "bg-secondary-container text-on-secondary-container" : "text-on-surface-variant",
                      )}
                    >
                      {link.icon && <span aria-hidden="true">{link.icon}</span>}
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          {footer && <div className="mt-auto border-t border-outline-variant pt-3">{footer}</div>}
        </div>
      </dialog>
    </>
  );
}
