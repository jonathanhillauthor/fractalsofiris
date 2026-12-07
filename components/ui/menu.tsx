"use client";

import Link from "next/link";
import {
  createContext,
  use,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

// Material 3 menu: a button that opens a list of actions. Keyboard: Enter/Space
// or ArrowDown opens it, arrows move, Home/End jump, Escape closes.
const CloseContext = createContext<() => void>(() => {});

export function Menu({
  label,
  trigger,
  triggerClassName,
  align = "end",
  children,
}: {
  /** Accessible name of the trigger button, e.g. "Account menu". */
  label: string;
  trigger: ReactNode;
  triggerClassName?: string;
  align?: "start" | "end";
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const items = () =>
    Array.from(listRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);

  function close(returnFocus = true) {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    items()[0]?.focus();
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function onListKeyDown(e: KeyboardEvent) {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown") list[(index + 1) % list.length]?.focus();
    else if (e.key === "ArrowUp") list[(index - 1 + list.length) % list.length]?.focus();
    else if (e.key === "Home") list[0]?.focus();
    else if (e.key === "End") list[list.length - 1]?.focus();
    else if (e.key === "Escape") close();
    else if (e.key === "Tab") return setOpen(false);
    else return;
    e.preventDefault();
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(
          "state-layer inline-flex cursor-pointer items-center justify-center rounded-full",
          triggerClassName,
        )}
      >
        {trigger}
      </button>
      {open && (
        <div
          ref={listRef}
          id={menuId}
          role="menu"
          aria-label={label}
          onKeyDown={onListKeyDown}
          className={cn(
            "absolute top-full z-50 mt-1 flex min-w-[200px] flex-col rounded-xs bg-surface-container py-2 text-on-surface shadow-e2",
            align === "end" ? "right-0" : "left-0",
          )}
        >
          <CloseContext value={() => close(false)}>{children}</CloseContext>
        </div>
      )}
    </div>
  );
}

const itemClasses =
  "state-layer flex h-12 w-full cursor-pointer items-center gap-3 px-3 text-left type-label-large text-on-surface focus-visible:outline-offset-[-3px]";

export function MenuItem({ href, icon, children }: { href: string; icon?: ReactNode; children: ReactNode }) {
  const close = use(CloseContext);
  return (
    <Link href={href} role="menuitem" tabIndex={-1} className={itemClasses} onClick={close}>
      {icon && <span aria-hidden="true" className="text-on-surface-variant">{icon}</span>}
      {children}
    </Link>
  );
}

// A menu item that is a button, e.g. a form's submit button for "Sign out".
export function MenuItemButton({
  icon,
  children,
  ...props
}: { icon?: ReactNode; children: ReactNode } & Omit<ComponentProps<"button">, "children" | "role">) {
  return (
    <button role="menuitem" tabIndex={-1} className={itemClasses} type="button" {...props}>
      {icon && <span aria-hidden="true" className="text-on-surface-variant">{icon}</span>}
      {children}
    </button>
  );
}

export function MenuDivider() {
  return <hr role="separator" className="my-2 border-outline-variant" />;
}
