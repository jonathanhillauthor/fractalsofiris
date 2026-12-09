import { describe, expect, it } from "vitest";
import { buildScheme, WORLD_SURFACES, worldColorVars } from "@/lib/theme/scheme";
import { contrast, lightness, ON_COLOR_SWITCH_L, textOnColor } from "./contrast";
import { DEFAULT_WORLDS, oldWorldRedirects } from "./defaults";
import { isWorldSymbol } from "./symbols";

describe("the twelve worlds", () => {
  it("are Iris to Shgoyar, in order, each with its own planet icon", () => {
    expect(DEFAULT_WORLDS.map((w) => w.name)).toEqual([
      "Iris",
      "Voepoeph",
      "Thoethue",
      "Ngruevm",
      "Zeiilesh",
      "Wrul",
      "Tashade",
      "Chingiide",
      "Beshieth",
      "Thangaz",
      "Zahnod",
      "Shgoyar",
    ]);
    for (const w of DEFAULT_WORLDS) {
      expect(w.symbol).toBe(`planet-${w.slug}`);
      expect(isWorldSymbol(w.symbol)).toBe(true);
    }
  });

  it("redirect the old /library/world-N addresses permanently, keeping the storyline", () => {
    const redirects = oldWorldRedirects();
    expect(redirects).toHaveLength(12);
    expect(redirects[0]).toEqual({ source: "/library/world-1/:rest*", destination: "/library/iris/:rest*", permanent: true });
    expect(redirects[11]).toEqual({
      source: "/library/world-12/:rest*",
      destination: "/library/shgoyar/:rest*",
      permanent: true,
    });
  });
});

// Mirrors the CSS in app/globals.css (decision 0028). CSS works out lightness
// (L*) itself; these tests check the limits give readable results for the
// twelve real colours in both themes.
describe("world colours and contrast", () => {
  const themes = [false, true].map((isDark) => {
    const scheme = buildScheme(isDark);
    const vars = worldColorVars(scheme, isDark);
    return { isDark, vars, surfaces: WORLD_SURFACES.map((role) => scheme[role]) };
  });
  const clamp = (l: number, min: number, max: number) => Math.min(Math.max(l, min), max);

  it("puts black or white text on each colour, whichever reads better, at 4.5:1 or more", () => {
    for (const { color } of DEFAULT_WORLDS) {
      const text = textOnColor(color);
      expect(contrast(color, text === "black" ? "#000000" : "#ffffff"), color).toBeGreaterThanOrEqual(4.5);
      // The CSS rule (lightness above 49.4 → black) picks the same.
      expect(lightness(color) > ON_COLOR_SWITCH_L ? "black" : "white", color).toBe(text);
    }
    // The old rule (62) picked white on Ngruevm orange and Wrul green.
    expect(textOnColor("#D2600F")).toBe("black");
    expect(textOnColor("#1F8A4C")).toBe("black");
  });

  it("keeps world-ink lines and icons at 4.5:1 on every surface, in both themes", () => {
    for (const { vars, surfaces } of themes) {
      const min = vars["--world-ink-min-l"];
      const max = vars["--world-ink-max-l"];
      for (const { color } of DEFAULT_WORLDS) {
        const inkL = clamp(lightness(color), min, max);
        for (const surface of surfaces) {
          // Contrast depends only on luminance, which follows from L*.
          const ratio = (Math.max(lum(inkL), lumHex(surface)) + 0.05) / (Math.min(lum(inkL), lumHex(surface)) + 0.05);
          expect(ratio, `${color} on ${surface}`).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it("outlines frames exactly when the colour is under 3:1 on a surface", () => {
    const outlined = (isDark: boolean) => {
      const { vars } = themes[isDark ? 1 : 0];
      const from = vars["--world-edge-from"];
      const dir = vars["--world-edge-dir"];
      return DEFAULT_WORLDS.filter((w) => (lightness(w.color) - from) * dir > 0).map((w) => w.name);
    };
    // Light theme: the pale colours (and Zeiilesh's gold).
    expect(outlined(false)).toEqual(["Zeiilesh", "Tashade", "Chingiide", "Beshieth", "Thangaz", "Zahnod", "Shgoyar"]);
    // Dark theme: the deep blue, purple and red.
    expect(outlined(true)).toEqual(["Iris", "Voepoeph", "Thoethue"]);
    // Every colour without an outline is at least 3:1 on every surface.
    for (const { isDark, surfaces } of themes) {
      for (const w of DEFAULT_WORLDS.filter((w) => !outlined(isDark).includes(w.name))) {
        for (const surface of surfaces) expect(contrast(w.color, surface), `${w.name} on ${surface}`).toBeGreaterThanOrEqual(3);
      }
    }
  });
});

function lum(l: number) {
  return l > 8 ? ((l + 16) / 116) ** 3 : (l * 27) / 24389;
}
function lumHex(hex: string) {
  const ch = (i: number) => {
    const s = parseInt(hex.slice(i, i + 2), 16) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(1) + 0.7152 * ch(3) + 0.0722 * ch(5);
}
