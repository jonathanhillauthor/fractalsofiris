import { Check, CircleCheck, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Page } from "@/components/site/page";
import { TextLink } from "@/components/site/text-link";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SUBSCRIPTION_TIERS, type SubscriptionTier } from "@/content/subscription-tiers";
import { getCurrentUser } from "@/lib/profile";
import { FeedbackButton } from "./feedback-form";

export const metadata: Metadata = {
  title: "Subscribe",
  description: "Join Fractals of Iris for free to read more stories, vote in polls and hear about new stories.",
};

// The part of a card that depends on who's looking (signed in or not).
async function TierAction({ tier }: { tier: SubscriptionTier }) {
  const user = await getCurrentUser();
  if (tier.status === "coming-soon") return <FeedbackButton signedIn={!!user} />;
  if (user) {
    return (
      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-2 type-title-medium text-secondary">
          <CircleCheck size={20} aria-hidden="true" /> You&apos;re subscribed
        </p>
        <p className="type-body-medium text-on-surface-variant">
          Choose what you hear about in your <TextLink href="/account#notifications">notification settings</TextLink>.
        </p>
      </div>
    );
  }
  return tier.joinHref ? <LinkButton href={tier.joinHref}>{tier.joinLabel ?? "Join"}</LinkButton> : null;
}

function TierCard({ tier }: { tier: SubscriptionTier }) {
  const soon = tier.status === "coming-soon";
  return (
    <Card variant={soon ? "outlined" : "elevated"} className="flex h-full flex-col gap-4 p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="type-headline-small">{tier.name}</h2>
        {soon && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-tertiary-container px-3 py-1.5 type-label-large text-on-tertiary-container">
            <Sparkles size={16} aria-hidden="true" /> Coming soon
          </span>
        )}
      </div>
      {!soon && <p className="type-title-large text-primary">{tier.price}</p>}
      <p className="type-body-large text-on-surface-variant">{tier.description}</p>
      {tier.benefits.length > 0 && (
        <ul className="flex flex-col gap-2">
          {tier.benefits.map((b) => (
            <li key={b} className="flex gap-2 type-body-medium">
              <Check size={18} className="mt-0.5 shrink-0 text-secondary" aria-hidden="true" />
              {b}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto pt-2">
        <Suspense fallback={<div className="h-10" />}>
          <TierAction tier={tier} />
        </Suspense>
      </div>
    </Card>
  );
}

export default function SubscribePage() {
  return (
    <Page title="Subscribe" description="Join for free to read more and take part. Becoming a Fractal is coming soon." width="lg">
      <ul className="grid gap-6 md:grid-cols-2">
        {SUBSCRIPTION_TIERS.map((tier) => (
          <li key={tier.id}>
            <TierCard tier={tier} />
          </li>
        ))}
      </ul>
    </Page>
  );
}
