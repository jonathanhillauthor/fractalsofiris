import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";

type FeaturedExcerpt = {
  id: string;
  excerpt: string;
  story: { slug: string; title: string };
};

// Passages the author picked for the home page: just the words, the story's
// title and a link to it (no frame, symbol or heading, by the author's
// choice). Left out entirely when there are none.
export function FeaturedExcerpts({ excerpts }: { excerpts: FeaturedExcerpt[] }) {
  if (excerpts.length === 0) return null;
  const single = excerpts.length === 1;
  return (
    <section aria-label="Story excerpts">
      <ul className={cn("grid gap-10", !single && "md:grid-cols-2")}>
        {excerpts.map((e) => (
          <li key={e.id}>
            <figure className={cn("flex h-full flex-col gap-4", single && "max-w-3xl")}>
              <blockquote
                className={cn(
                  "font-serif text-on-surface italic whitespace-pre-line",
                  single ? "text-xl leading-9" : "text-lg leading-8",
                )}
              >
                “{e.excerpt}”
              </blockquote>
              <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 type-label-large">
                <cite className="text-on-surface-variant not-italic">{e.story.title}</cite>
                <Link
                  href={`/stories/${e.story.slug}`}
                  className="inline-flex items-center gap-1 rounded-xs text-primary underline-offset-2 hover:underline"
                >
                  Read the story <ArrowRight size={16} aria-hidden="true" />
                  <span className="sr-only">: {e.story.title}</span>
                </Link>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
