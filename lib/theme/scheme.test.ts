import { describe, expect, it } from "vitest";
import { buildScheme, buildThemeCss, COLOR_ROLES } from "./scheme";

describe("theme scheme", () => {
  it("produces every colour role as a hex value in both modes", () => {
    for (const dark of [false, true]) {
      const scheme = buildScheme(dark);
      for (const role of COLOR_ROLES) expect(scheme[role]).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("keeps light-mode primary dark enough for white text", () => {
    const hex = buildScheme(false).primary;
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    const luminance = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    // WCAG contrast of white on primary must be at least 7:1 (AAA).
    expect(1.05 / (luminance + 0.05)).toBeGreaterThan(7);
  });

  it("writes light, dark and no-JavaScript fallback rules", () => {
    const css = buildThemeCss();
    expect(css).toContain(':root[data-theme="dark"]');
    expect(css).toContain("prefers-color-scheme: dark");
    expect(css).toContain(".theme-dark{");
    expect(css).toContain("--md-sys-color-surface-container-high:");
  });
});
