"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { Page } from "@/components/site/page";
import { Button, LinkButton } from "@/components/ui/button";

// Shown when something unexpected goes wrong while loading a page.
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Page title="Something went wrong" width="sm">
      <p className="mb-6 type-body-large text-on-surface-variant">
        Sorry, this page couldn&apos;t be loaded. Please try again in a moment.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => retry()}>Try again</Button>
        <LinkButton href="/" variant="outlined">
          Go home
        </LinkButton>
      </div>
    </Page>
  );
}
