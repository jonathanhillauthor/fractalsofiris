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

// Every symbol a world can have, in one place. The database stores the key
// (worlds.symbol, e.g. "planet-iris"); the admin page offers these keys as a
// picker, planet icons first. Draw a symbol with components/world/WorldSymbol.tsx,
// never by hand, so the right image file is chosen for the size.
//
// Two kinds:
//   planet: Jonathan's carved planet icons, PNG files in public/worlds/
//           (portrait ovals, 10:13). A bold version for small sizes
//           (64 and 128 px wide) and a detailed one for large sizes (256, 512).
//   icon:   a simple line icon from lucide-react (the original symbols, kept so
//           nothing breaks if a world still uses one).

/** The four files of one planet icon. Widths 64/128/256/512, heights 83/166/333/666. */
export type PlanetImages = {
  /** Bold, 64 px wide. */
  smallest: string;
  /** Bold, 128 px wide. */
  small: string;
  /** Detailed, 256 px wide. */
  large: string;
  /** Detailed, 512 px wide. */
  largest: string;
};

export type SymbolEntry =
  | { kind: "planet"; label: string; images: PlanetImages }
  | { kind: "icon"; label: string; Icon: LucideIcon };

/** The planet icons' width:height ratio (520:676 in the originals). */
export const PLANET_RATIO = 10 / 13;

/** Displays this tall (CSS px) or smaller use the bold files; taller ones use the detailed files. */
export const BOLD_MAX_HEIGHT = 64;

function planet(slug: string, label: string): SymbolEntry {
  return {
    kind: "planet",
    label,
    images: {
      smallest: `/worlds/${slug}-64.png`,
      small: `/worlds/${slug}-128.png`,
      large: `/worlds/${slug}-256.png`,
      largest: `/worlds/${slug}-512.png`,
    },
  };
}

const icon = (label: string, Icon: LucideIcon): SymbolEntry => ({ kind: "icon", label, Icon });

export const WORLD_SYMBOLS = {
  // Planet icons, in world order (Iris is world 1).
  "planet-iris": planet("iris", "Iris planet"),
  "planet-voepoeph": planet("voepoeph", "Voepoeph planet"),
  "planet-thoethue": planet("thoethue", "Thoethue planet"),
  "planet-ngruevm": planet("ngruevm", "Ngruevm planet"),
  "planet-zeiilesh": planet("zeiilesh", "Zeiilesh planet"),
  "planet-wrul": planet("wrul", "Wrul planet"),
  "planet-tashade": planet("tashade", "Tashade planet"),
  "planet-chingiide": planet("chingiide", "Chingiide planet"),
  "planet-beshieth": planet("beshieth", "Beshieth planet"),
  "planet-thangaz": planet("thangaz", "Thangaz planet"),
  "planet-zahnod": planet("zahnod", "Zahnod planet"),
  "planet-shgoyar": planet("shgoyar", "Shgoyar planet"),
  // Simple line icons (the original symbols). To add one, import another icon
  // from lucide-react (https://lucide.dev/icons) and add a line here.
  star: icon("Star", Star),
  leaf: icon("Leaf", Leaf),
  flame: icon("Flame", Flame),
  waves: icon("Waves", Waves),
  sun: icon("Sun", Sun),
  moon: icon("Moon", Moon),
  mountain: icon("Mountain", Mountain),
  gem: icon("Gem", Gem),
  feather: icon("Feather", Feather),
  sprout: icon("Sprout", Sprout),
  key: icon("Key", Key),
  eye: icon("Eye", Eye),
  anchor: icon("Anchor", Anchor),
  bird: icon("Bird", Bird),
  book: icon("Book", BookOpen),
  castle: icon("Castle", Castle),
  compass: icon("Compass", Compass),
  crown: icon("Crown", Crown),
  flower: icon("Flower", Flower2),
  heart: icon("Heart", Heart),
  shield: icon("Shield", Shield),
  snowflake: icon("Snowflake", Snowflake),
  sparkles: icon("Sparkles", Sparkles),
  tree: icon("Tree", TreePine),
} satisfies Record<string, SymbolEntry>;

export type WorldSymbolKey = keyof typeof WORLD_SYMBOLS;

/** Every key, planet icons first (the order the admin picker shows them). */
export const SYMBOL_KEYS = Object.keys(WORLD_SYMBOLS) as WorldSymbolKey[];

export function isWorldSymbol(value: string): value is WorldSymbolKey {
  return Object.hasOwn(WORLD_SYMBOLS, value);
}

/** The entry for a key. Unknown keys (e.g. a typo in the database) fall back to Sparkles. */
export function symbolEntry(key: string): SymbolEntry {
  return isWorldSymbol(key) ? WORLD_SYMBOLS[key] : WORLD_SYMBOLS.sparkles;
}

/** A planet icon's width for a display height, keeping the 10:13 ratio. */
export function planetWidth(height: number): number {
  return Math.round(height * PLANET_RATIO);
}

/**
 * Which two files to offer the browser for a planet shown `height` CSS px tall:
 * the bold pair at 64 px or less, the detailed pair above that. The browser
 * picks between the two (srcset) by screen sharpness.
 */
export function planetSources(images: PlanetImages, height: number) {
  const bold = height <= BOLD_MAX_HEIGHT;
  const [one, two] = bold ? [images.smallest, images.small] : [images.large, images.largest];
  const [w1, w2] = bold ? [64, 128] : [256, 512];
  return { bold, src: two, srcSet: `${one} ${w1}w, ${two} ${w2}w` };
}
