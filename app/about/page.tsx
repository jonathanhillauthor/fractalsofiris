import { Page } from "@/components/site/page";
import { ABOUT } from "@/content/about";

export const metadata = { title: ABOUT.title };

// The About Us page. The words live in content/about.ts.
export default function AboutPage() {
  return (
    <Page title={ABOUT.title}>
      <div className="flex max-w-prose flex-col gap-3 type-body-large text-on-surface-variant">
        {ABOUT.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </Page>
  );
}
