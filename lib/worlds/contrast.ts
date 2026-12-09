// Contrast maths for world colours (WCAG 2 relative luminance and contrast
// ratio). Used to work out, for each theme, how light or dark a world colour
// may be before lines, icons or text in it stop being visible. See decision
// 0028 and the world-colour tokens in app/globals.css.

function channel(c: number) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

/** WCAG relative luminance (0 = black, 1 = white) of "#RRGGBB". */
export function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two luminances (1 to 21). */
export function contrastOf(y1: number, y2: number): number {
  const [hi, lo] = y1 > y2 ? [y1, y2] : [y2, y1];
  return (hi + 0.05) / (lo + 0.05);
}

/** WCAG contrast ratio between two "#RRGGBB" colours. */
export function contrast(a: string, b: string): number {
  return contrastOf(luminance(a), luminance(b));
}

/** CIE lightness L* (0–100, what CSS lch() calls `l`) for a luminance. */
export function lightnessFromLuminance(y: number): number {
  return y > 216 / 24389 ? 116 * Math.cbrt(y) - 16 : (24389 / 27) * y;
}

/** The luminance for a CIE lightness L*. */
export function luminanceFromLightness(l: number): number {
  return l > 8 ? ((l + 16) / 116) ** 3 : (l * 27) / 24389;
}

/** CIE lightness L* of "#RRGGBB". */
export function lightness(hex: string): number {
  return lightnessFromLuminance(luminance(hex));
}

/**
 * Black or white text on a world colour: whichever has the higher contrast.
 * The switch-over is at L* ≈ 49.4 (luminance 0.179), the value app/globals.css
 * uses for --color-on-world.
 */
export function textOnColor(hex: string): "black" | "white" {
  const y = luminance(hex);
  return contrastOf(y, 0) >= contrastOf(y, 1) ? "black" : "white";
}

/** The L* at which black and white text have equal contrast. */
export const ON_COLOR_SWITCH_L = lightnessFromLuminance(Math.sqrt(1.05 * 0.05) - 0.05);

/**
 * The lightness limits for world colours drawn on a theme's surfaces.
 * `surfaces` are the theme's background colours that world colours appear on.
 *   ink:  the darkest (light theme) or lightest (dark theme) L* that still
 *         reaches 4.5:1 on every surface; world-ink is clamped to it.
 *   edge: past this L*, the exact colour is under 3:1 on some surface, so the
 *         world frame gets a thin outline in the ink colour.
 */
export function worldColorLimits(surfaces: string[], isDark: boolean) {
  const ys = surfaces.map(luminance);
  if (isDark) {
    // Must be lighter than the lightest surface by the ratio.
    const y = Math.max(...ys);
    return {
      ink: Math.ceil(lightnessFromLuminance(4.5 * (y + 0.05) - 0.05)),
      edge: Math.ceil(lightnessFromLuminance(3 * (y + 0.05) - 0.05)),
    };
  }
  // Must be darker than the darkest surface by the ratio.
  const y = Math.min(...ys);
  return {
    ink: Math.floor(lightnessFromLuminance((y + 0.05) / 4.5 - 0.05)),
    edge: Math.floor(lightnessFromLuminance((y + 0.05) / 3 - 0.05)),
  };
}
