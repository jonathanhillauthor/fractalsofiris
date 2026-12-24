"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

// A world without published stories, in the library's row of worlds. Pressing
// it opens a pop-up with the world's description and "no stories yet".
export function WorldPreview({
  slug,
  name,
  description,
  symbol,
  className,
  children,
  adminHref,
}: {
  slug: string;
  name: string;
  description: string;
  symbol: ReactNode;
  className?: string;
  children: ReactNode;
  /** For the author: where this world's unpublished stories are. */
  adminHref?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={name}
        icon={symbol}
        actions={
          <>
            <LinkButton href={`/worlds/${slug}`} variant="text">
              More about {name}
            </LinkButton>
            <Button onClick={() => setOpen(false)}>Close</Button>
          </>
        }
      >
        {description && <p className="font-serif text-lg leading-7 whitespace-pre-line text-on-surface">{description}</p>}
        <p className="mt-4 type-body-large">There are no stories here yet.</p>
        {adminHref && (
          <p className="mt-2">
            <Link href={adminHref} className="rounded-xs text-primary underline underline-offset-2">
              See your drafts in {name}
            </Link>{" "}
            (only you see this link)
          </p>
        )}
      </Dialog>
    </>
  );
}
