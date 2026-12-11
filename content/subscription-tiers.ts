// The options on /subscribe, in display order. To add a tier, add an entry
// here; the page builds one card per entry (decision 0016).

export type SubscriptionTier = {
  id: string;
  name: string;
  price: string;
  description: string;
  benefits: string[];
  /** "available": can be joined now. "coming-soon": shown, but can't be joined yet. */
  status: "available" | "coming-soon";
  /** Where the "join" button goes, for available tiers. */
  joinHref?: string;
  joinLabel?: string;
};

export const SUBSCRIPTION_TIERS: SubscriptionTier[] = [
  {
    id: "free",
    name: "Free account",
    price: "Free",
    description: "Everything you need to follow the stories as they come out.",
    benefits: [
      "Read stories for free-account members",
      "Vote in polls",
      "Hear about new stories and polls, on the site and by email",
    ],
    status: "available",
    joinHref: "/signup",
    joinLabel: "Join free",
  },
  {
    id: "paid",
    name: "Become a Fractal",
    price: "Coming soon",
    description: "Unlock every story and claim your place in the universe, while supporting the writing. Tell us what you'd like to see.",
    benefits: [],
    status: "coming-soon",
  },
];
