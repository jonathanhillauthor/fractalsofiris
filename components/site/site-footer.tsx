import { cacheLife } from "next/cache";
import Link from "next/link";

// The year is cached for a day, so the footer can be part of the static page.
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const FOOTER_LINKS = [
  { href: "/about", label: "About us" },
  { href: "/library", label: "Story Library" },
  { href: "/polls", label: "Polls" },
  { href: "/subscribe", label: "Subscribe" },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-outline-variant bg-surface-container-low">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-6">
        <p className="type-body-small text-on-surface-variant">
          © <CopyrightYear /> Fractals of Iris. All rights reserved.
        </p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {FOOTER_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="rounded-xs type-label-large text-on-surface-variant hover:text-on-surface hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
