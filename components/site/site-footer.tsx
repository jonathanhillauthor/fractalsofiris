import { cacheLife } from "next/cache";

// The year is cached for a day, so the footer can be part of the static page.
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-outline-variant bg-surface-container-low">
      <p className="mx-auto max-w-6xl px-4 py-6 type-body-small text-on-surface-variant">
        © <CopyrightYear /> Fractals of Iris. All rights reserved.
      </p>
    </footer>
  );
}
