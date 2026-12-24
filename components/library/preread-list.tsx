import { CircleCheck, CircleCheckBig } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";

export type Preread = {
  id: string;
  slug: string;
  title: string;
  /** True/false for signed-in readers; null when we can't know (visitors), which hides the checks. */
  read: boolean | null;
};

// "Suggested pre-reads" on a story's page. Not read yet: a greyed-out check
// and normal words. Read ("Finish reading" was pressed): a clear check, and
// the words are greyed out instead.
export function PrereadList({ prereads }: { prereads: Preread[] }) {
  if (prereads.length === 0) return null;
  return (
    <section aria-labelledby="prereads-heading" className="mx-auto mt-6 w-fit max-w-full text-left">
      <h2 id="prereads-heading" className="type-title-small text-on-surface-variant">
        Suggested pre-reads
      </h2>
      <ul className="mt-1 flex flex-col">
        {prereads.map((p) => (
          <li key={p.id} className="flex items-center gap-2">
            {p.read !== null &&
              (p.read ? (
                <CircleCheckBig size={20} aria-hidden="true" className="shrink-0 text-world-ink" />
              ) : (
                <CircleCheck size={20} aria-hidden="true" className="shrink-0 text-on-surface/30" />
              ))}
            <Link
              href={`/stories/${p.slug}`}
              className={cn(
                "rounded-xs py-1.5 type-body-large underline-offset-2 hover:underline",
                p.read ? "text-on-surface-variant opacity-75" : "text-on-surface",
              )}
            >
              {p.title}
              {p.read !== null && <span className="sr-only">{p.read ? " (read)" : " (not read yet)"}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
