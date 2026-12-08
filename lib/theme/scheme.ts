import {
  argbFromHex,
  DynamicScheme,
  Hct,
  hexFromArgb,
  MaterialDynamicColors,
  TonalPalette,
} from "@material/material-color-utilities";
import { SOURCE_COLORS } from "./source-colors";

// Builds the Material 3 light and dark colour schemes from SOURCE_COLORS and
// returns them as CSS variables (--md-sys-color-<role>). This runs on the
// server when the root layout is prerendered, so no colour code ships to the
// browser. app/globals.css maps these variables into Tailwind classes such as
// bg-primary or text-on-surface.

// Variant.TONAL_SPOT from the library (the enum isn't exported in v0.3.0).
const TONAL_SPOT = 2;

// Every colour role we expose, as [css-name, library-name].
const ROLES = [
  ["primary", "primary"],
  ["on-primary", "onPrimary"],
  ["primary-container", "primaryContainer"],
  ["on-primary-container", "onPrimaryContainer"],
  ["inverse-primary", "inversePrimary"],
  ["secondary", "secondary"],
  ["on-secondary", "onSecondary"],
  ["secondary-container", "secondaryContainer"],
  ["on-secondary-container", "onSecondaryContainer"],
  ["tertiary", "tertiary"],
  ["on-tertiary", "onTertiary"],
  ["tertiary-container", "tertiaryContainer"],
  ["on-tertiary-container", "onTertiaryContainer"],
  ["error", "error"],
  ["on-error", "onError"],
  ["error-container", "errorContainer"],
  ["on-error-container", "onErrorContainer"],
  ["background", "background"],
  ["on-background", "onBackground"],
  ["surface", "surface"],
  ["on-surface", "onSurface"],
  ["surface-variant", "surfaceVariant"],
  ["on-surface-variant", "onSurfaceVariant"],
  ["surface-dim", "surfaceDim"],
  ["surface-bright", "surfaceBright"],
  ["surface-container-lowest", "surfaceContainerLowest"],
  ["surface-container-low", "surfaceContainerLow"],
  ["surface-container", "surfaceContainer"],
  ["surface-container-high", "surfaceContainerHigh"],
  ["surface-container-highest", "surfaceContainerHighest"],
  ["inverse-surface", "inverseSurface"],
  ["inverse-on-surface", "inverseOnSurface"],
  ["outline", "outline"],
  ["outline-variant", "outlineVariant"],
  ["shadow", "shadow"],
  ["scrim", "scrim"],
  ["surface-tint", "surfaceTint"],
] as const;

export const COLOR_ROLES = ROLES.map(([css]) => css);

function palettes() {
  const primary = argbFromHex(SOURCE_COLORS.primary);
  const secondary = argbFromHex(SOURCE_COLORS.secondary);
  const neutral = Hct.fromInt(argbFromHex(SOURCE_COLORS.neutral));
  const primaryHct = Hct.fromInt(primary);
  return {
    sourceColorArgb: primary,
    // Keep the exact hue and colourfulness of the purple and green.
    primaryPalette: TonalPalette.fromInt(primary),
    secondaryPalette: TonalPalette.fromInt(secondary),
    // Tertiary isn't specified, so derive a muted rose from the purple.
    tertiaryPalette: TonalPalette.fromHueAndChroma((primaryHct.hue + 60) % 360, 32),
    // Surfaces: the grey's hue, kept very low in colour so they read as grey.
    neutralPalette: TonalPalette.fromHueAndChroma(neutral.hue, Math.min(neutral.chroma, 6)),
    neutralVariantPalette: TonalPalette.fromHueAndChroma(neutral.hue, Math.min(neutral.chroma + 4, 10)),
  };
}

export function buildScheme(isDark: boolean): Record<string, string> {
  const p = palettes();
  const scheme = new DynamicScheme({ ...p, variant: TONAL_SPOT, contrastLevel: 0, isDark });
  const colors: Record<string, string> = {};
  for (const [css, lib] of ROLES) {
    colors[css] = hexFromArgb(MaterialDynamicColors[lib].getArgb(scheme));
  }
  if (!isDark) {
    // Standard M3 uses tone 40 for light-mode primary/secondary, which turns the
    // requested dark purple and dark green into mid tones. Tone 30 keeps them
    // dark (and only increases contrast against the white text on them).
    colors.primary = hexFromArgb(p.primaryPalette.tone(30));
    colors.secondary = hexFromArgb(p.secondaryPalette.tone(30));
    colors["surface-tint"] = colors.primary;
  }
  return colors;
}

function declarations(colors: Record<string, string>) {
  return Object.entries(colors)
    .map(([role, hex]) => `--md-sys-color-${role}:${hex};`)
    .join("");
}

// CSS for both schemes. The inline script in app/layout.tsx sets
// data-theme="light" or "dark" on <html> before the first paint; the media
// query is a fallback for visitors with JavaScript turned off. The
// .theme-dark class gives one element the dark scheme in either theme (used
// for the Fractals Map's night-sky stage).
export function buildThemeCss() {
  const light = declarations(buildScheme(false));
  const dark = declarations(buildScheme(true));
  return [
    `:root{${light}color-scheme:light;}`,
    `:root[data-theme="dark"]{${dark}color-scheme:dark;}`,
    `@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){${dark}color-scheme:dark;}}`,
    `.theme-dark{${dark}color-scheme:dark;}`,
  ].join("\n");
}
