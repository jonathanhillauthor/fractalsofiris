import { createElement } from "react";
import {
  Anchor,
  Bird,
  BookOpen,
  Castle,
  Compass,
  Crown,
  Eye,
  Feather,
  Flame,
  Flower2,
  Gem,
  Heart,
  Key,
  Leaf,
  Moon,
  Mountain,
  Shield,
  Snowflake,
  Sparkles,
  Sprout,
  Star,
  Sun,
  TreePine,
  Waves,
  type LucideIcon,
} from "lucide-react";

// The symbols a world can have. The database stores the key (e.g. "star");
// the admin page offers these as a dropdown. To add one, import another icon
// from lucide-react (https://lucide.dev/icons) and add a line here.
export const WORLD_SYMBOLS = {
  star: { label: "Star", Icon: Star },
  leaf: { label: "Leaf", Icon: Leaf },
  flame: { label: "Flame", Icon: Flame },
  waves: { label: "Waves", Icon: Waves },
  sun: { label: "Sun", Icon: Sun },
  moon: { label: "Moon", Icon: Moon },
  mountain: { label: "Mountain", Icon: Mountain },
  gem: { label: "Gem", Icon: Gem },
  feather: { label: "Feather", Icon: Feather },
  sprout: { label: "Sprout", Icon: Sprout },
  key: { label: "Key", Icon: Key },
  eye: { label: "Eye", Icon: Eye },
  anchor: { label: "Anchor", Icon: Anchor },
  bird: { label: "Bird", Icon: Bird },
  book: { label: "Book", Icon: BookOpen },
  castle: { label: "Castle", Icon: Castle },
  compass: { label: "Compass", Icon: Compass },
  crown: { label: "Crown", Icon: Crown },
  flower: { label: "Flower", Icon: Flower2 },
  heart: { label: "Heart", Icon: Heart },
  shield: { label: "Shield", Icon: Shield },
  snowflake: { label: "Snowflake", Icon: Snowflake },
  sparkles: { label: "Sparkles", Icon: Sparkles },
  tree: { label: "Tree", Icon: TreePine },
} satisfies Record<string, { label: string; Icon: LucideIcon }>;

export type WorldSymbol = keyof typeof WORLD_SYMBOLS;

export function isWorldSymbol(value: string): value is WorldSymbol {
  return Object.hasOwn(WORLD_SYMBOLS, value);
}

export function symbolIcon(value: string): LucideIcon {
  return isWorldSymbol(value) ? WORLD_SYMBOLS[value].Icon : Sparkles;
}

/** Renders a world's symbol icon by its key. */
export function SymbolIcon({ symbol, size = 20 }: { symbol: string; size?: number }) {
  return createElement(symbolIcon(symbol), { size, "aria-hidden": true });
}
