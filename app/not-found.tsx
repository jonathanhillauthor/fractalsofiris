import { Page } from "@/components/site/page";
import { LinkButton } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Page title="Page not found" width="sm">
      <p className="mb-6 type-body-large text-on-surface-variant">
        We couldn&apos;t find that page. It may have moved, or the link may be mistyped.
      </p>
      <div className="flex flex-wrap gap-3">
        <LinkButton href="/library">Browse the Story Library</LinkButton>
        <LinkButton href="/" variant="outlined">
          Go home
        </LinkButton>
      </div>
    </Page>
  );
}
