import type { Metadata } from "next";
import { Suspense } from "react";
import { Notice, Page } from "@/components/site/page";
import { TextLink } from "@/components/site/text-link";
import { UnsubscribeForm } from "./unsubscribe-form";

export const metadata: Metadata = { title: "Email settings", robots: { index: false } };

// The link in every notification email lands here. It asks for a click rather
// than unsubscribing straight away, because email scanners open links by
// themselves and would otherwise unsubscribe people by accident.
async function Content({ searchParams }: { searchParams: PageProps<"/unsubscribe">["searchParams"] }) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) {
    return (
      <Notice tone="error">
        This link is incomplete. You can turn emails off in your <TextLink href="/account#notifications">account settings</TextLink>.
      </Notice>
    );
  }
  return <UnsubscribeForm token={token} />;
}

export default function UnsubscribePage({ searchParams }: PageProps<"/unsubscribe">) {
  return (
    <Page title="Turn off emails" description="Stop getting emails about new stories, polls and news from Fractals of Iris." width="sm">
      <Suspense fallback={null}>
        <Content searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}
