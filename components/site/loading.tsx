import { cn } from "@/lib/cn";

// Placeholder blocks shown while a page's data loads.
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-md bg-surface-container-high", className)} />;
}

export function LoadingCards({ count = 3, label = "Loading…" }: { count?: number; label?: string }) {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-36 w-full" />
      ))}
    </div>
  );
}
