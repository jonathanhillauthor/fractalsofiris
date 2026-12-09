import { cn } from "@/lib/cn";

// The Fractals of Iris logo (the iris flower with the Iris rune at its heart)
// and the wordmark ("The Fractals of Iris" with the rune as the I).
// Drawn from Jonathan's own sketches; the master files and every other
// version live in the brand kit, not in this repo. The files here are in
// public/brand/. Each comes in a light and a dark version, and the page's
// theme (data-theme on <html>) decides which one shows.
//
// Plain <img> rather than next/image: they are SVGs, so there is nothing to
// resize or optimise.

/** The flower on its own. Decorative: the wordmark beside it carries the name. */
export function Logo({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("inline-flex shrink-0", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-mark.svg" alt="" width={37} height={40} className="h-10 w-auto dark:hidden" draggable={false} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-mark-dark.svg" alt="" width={37} height={40} className="hidden h-10 w-auto dark:block" draggable={false} />
    </span>
  );
}

/** "The Fractals of Iris", with the Iris rune as the I. Shrinks to fit on narrow screens. */
export function Wordmark({ className }: { className?: string }) {
  const img = "h-[22px] w-auto max-w-full object-contain object-left sm:h-[30px]";
  return (
    <span className={cn("flex min-w-0", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/wordmark.svg" alt="The Fractals of Iris" width={245} height={30} className={cn(img, "dark:hidden")} draggable={false} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/wordmark-dark.svg" alt="The Fractals of Iris" width={245} height={30} className={cn(img, "hidden dark:block")} draggable={false} />
    </span>
  );
}
