import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

// An underlined inline link in the primary colour.
export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn("rounded-xs text-primary underline underline-offset-2 hover:decoration-2", className)}
      {...props}
    />
  );
}
