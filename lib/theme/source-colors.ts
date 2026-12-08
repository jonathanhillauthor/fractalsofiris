// The three colours the whole site's palette is generated from.
// Change these hex values to re-theme the site; every Material 3 colour role
// (primary, surface, outline, ...) for light and dark mode is derived from them
// in lib/theme/scheme.ts.
export const SOURCE_COLORS = {
  /** Dark purple: buttons, links, highlights. */
  primary: "#4B2E83",
  /** Dark green: secondary accents, tonal buttons, selected items. */
  secondary: "#1F5C45",
  /** Dark grey: backgrounds and surfaces (a hint of its hue is kept). */
  neutral: "#2F2F36",
} as const;
