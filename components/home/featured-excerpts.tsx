import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { WorldFrame } from "@/components/world/WorldFrame";
import { cn } from "@/lib/cn";

type FeaturedExcerpt = {
  id: string;
  excerpt: string;
  story: { slug: string; title: string; world: { name: string; color: string; symbol: string } };
};

// Passages the author picked for the home page, each in its world's frame
// with a link to the full story. Hidden entirely when there are none.
export function FeaturedExcerpts({ excerpts }: { excerpts: FeaturedExcerpt[] }) {
  if (excerpts.length === 0) return null;
  const single = excerpts.length === 1;
  return (
    <section aria-labelledby="excerpts-heading" className="flex flex-col gap-4">
      <h2 id="excerpts-heading" className="type-headline-small">
        {single ? "From the library" : "Excerpts from the library"}
      </h2>
      <ul className={cn("grid gap-6", !single && "md:grid-cols-2")}>
        {excerpts.map((e) => (
          <li key={e.id}>
            <WorldFrame color={e.story.world.color} symbol={e.story.world.symbol} className="h-full" contentClassName="flex h-full flex-col gap-4">
              <figure className="flex h-full flex-col gap-4">
                <blockquote
                  className={cn(
                    "font-serif text-on-surface italic whitespace-pre-line",
                    single ? "text-xl leading-9" : "text-lg leading-8",
                  )}
                >
                  “{e.excerpt}”
                </blockquote>
                <figcaption className="mt-auto flex flex-wrap items-center justify-between gap-2 type-label-large text-on-surface-variant">
                  <span>
                    From <cite className="text-on-surface not-italic">{e.story.title}</cite> · {e.story.world.name}
                  </span>
                  <Link
                    href={`/stories/${e.story.slug}`}
                    className="inline-flex items-center gap-1 rounded-xs text-primary underline-offset-2 hover:underline"
                  >
                    Read the story <ArrowRight size={16} aria-hidden="true" />
                    <span className="sr-only">: {e.story.title}</span>
                  </Link>
                </figcaption>
              </figure>
            </WorldFrame>
          </li>
        ))}
      </ul>
    </section>
  );
}
