import { cn } from "@/lib/cn";

// PLACEHOLDER LOGO. To use a real logo, put the image in /public (for example
// /public/logo.png) and replace the <span> below with:
//   <Image src="/logo.png" alt="" width={36} height={36} className={className} />
// (alt="" because the site name always sits next to it, so screen readers
// don't need to hear "logo" first.)
// (import Image from "next/image").
export function Logo({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-primary-container text-on-primary-container type-label-small",
        className,
      )}
    >
      Logo
    </span>
  );
}
