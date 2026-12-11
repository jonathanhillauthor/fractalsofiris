"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

// One row under "Planets it meets:" on a world page: the other world's icon
// and name (a link to its page) and a button that opens the list of their
// next meetings. Closed by default.
export function MeetingRow({
  href,
  name,
  icon,
  buttonLabel,
  children,
}: {
  href: string;
  name: string;
  icon: ReactNode;
  buttonLabel: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="rounded-md border border-outline-variant">
      <div className="flex items-center gap-3 py-2 pr-1 pl-3">
        {icon}
        <Link href={href} className="rounded-xs type-title-medium text-on-surface underline-offset-2 hover:underline">
          {name}
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={`${buttonLabel} with ${name}`}
          onClick={() => setOpen((o) => !o)}
          className="state-layer ml-auto flex h-10 cursor-pointer items-center gap-1 rounded-full px-3 type-label-large text-on-surface-variant"
        >
          <span className="hidden sm:inline">{buttonLabel}</span>
          <ChevronDown size={20} aria-hidden="true" className={cn("transition-transform", open && "rotate-180")} />
        </button>
      </div>
      <div id={id} hidden={!open} className="px-3 pb-3 pl-[3.75rem]">
        {children}
      </div>
    </div>
  );
}
