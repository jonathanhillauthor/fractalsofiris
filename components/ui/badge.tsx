import { cn } from "@/lib/cn";

// Material 3 badge: a small red count (or a dot when `count` is omitted).
// `label` is the screen-reader text, e.g. "3 unread notifications".
export function Badge({ count, label, className }: { count?: number; label?: string; className?: string }) {
  if (count === 0) return null;
  const text = count === undefined ? "" : count > 99 ? "99+" : String(count);
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-error text-on-error type-label-small",
        count === undefined ? "size-1.5" : "h-4 min-w-4 px-1",
        className,
      )}
    >
      <span aria-hidden={label ? "true" : undefined}>{text}</span>
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}
