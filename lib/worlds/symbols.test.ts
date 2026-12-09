import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { WorldSymbol } from "@/components/world/WorldSymbol";
import {
  isWorldSymbol,
  planetSources,
  planetWidth,
  SYMBOL_KEYS,
  symbolEntry,
  WORLD_SYMBOLS,
  type PlanetImages,
} from "./symbols";

const PLANETS = [
  "iris",
  "voepoeph",
  "thoethue",
  "ngruevm",
  "zeiilesh",
  "wrul",
  "tashade",
  "chingiide",
  "beshieth",
  "thangaz",
  "zahnod",
  "shgoyar",
];

/** Width and height from a PNG file's header. */
function pngSize(publicPath: string) {
  const buf = readFileSync(join(process.cwd(), "public", publicPath));
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const iris = (WORLD_SYMBOLS["planet-iris"] as { images: PlanetImages }).images;

describe("world symbol registry", () => {
  it("has the 12 planet keys first, in world order, then the line icons", () => {
    expect(SYMBOL_KEYS.slice(0, 12)).toEqual(PLANETS.map((p) => `planet-${p}`));
    expect(SYMBOL_KEYS).toContain("star");
    expect(SYMBOL_KEYS.slice(12).every((k) => !k.startsWith("planet-"))).toBe(true);
  });

  it("points every planet key at four existing files with the right pixel sizes", () => {
    const expected = { smallest: [64, 83], small: [128, 166], large: [256, 333], largest: [512, 666] } as const;
    for (const p of PLANETS) {
      const entry = symbolEntry(`planet-${p}`);
      expect(entry.kind).toBe("planet");
      if (entry.kind !== "planet") continue;
      for (const [which, [w, h]] of Object.entries(expected)) {
        const file = entry.images[which as keyof PlanetImages];
        expect(file).toBe(`/worlds/${p}-${w}.png`);
        expect(existsSync(join(process.cwd(), "public", file)), file).toBe(true);
        expect(pngSize(file), file).toEqual({ width: w, height: h });
      }
    }
  });

  it("keeps the old line icons and falls back for unknown keys", () => {
    expect(isWorldSymbol("star")).toBe(true);
    expect(isWorldSymbol("planet-pluto")).toBe(false);
    expect(symbolEntry("star").kind).toBe("icon");
    expect(symbolEntry("nonsense")).toBe(WORLD_SYMBOLS.sparkles);
  });

  // Every key must fit the database check on worlds.symbol.
  it("only has keys the database accepts", () => {
    for (const key of SYMBOL_KEYS) expect(key).toMatch(/^[a-z][a-z-]{0,30}$/);
  });
});

describe("choosing the planet files by size", () => {
  it("uses the bold files at 64 px tall or less", () => {
    for (const h of [16, 32, 48, 56, 64]) {
      const s = planetSources(iris, h);
      expect(s.bold).toBe(true);
      expect(s.srcSet).toBe("/worlds/iris-64.png 64w, /worlds/iris-128.png 128w");
    }
  });

  it("uses the detailed files above 64 px", () => {
    for (const h of [65, 96, 200, 666]) {
      const s = planetSources(iris, h);
      expect(s.bold).toBe(false);
      expect(s.srcSet).toBe("/worlds/iris-256.png 256w, /worlds/iris-512.png 512w");
    }
  });

  it("keeps the 10:13 portrait ratio", () => {
    expect(planetWidth(13)).toBe(10);
    expect(planetWidth(52)).toBe(40);
    expect(planetWidth(666)).toBe(512);
  });
});

describe("WorldSymbol", () => {
  const render = (props: Parameters<typeof WorldSymbol>[0]) => renderToStaticMarkup(createElement(WorldSymbol, props));

  it("draws a small planet with the bold files, unstretched, with alt text", () => {
    const html = render({ symbol: "planet-wrul", height: 52, name: "Wrul" });
    expect(html).toContain('srcSet="/worlds/wrul-64.png 64w, /worlds/wrul-128.png 128w"');
    expect(html).toContain('width="40"');
    expect(html).toContain('height="52"');
    expect(html).toContain('sizes="40px"');
    expect(html).toContain('alt="Wrul symbol"');
  });

  it("draws a large planet with the detailed files", () => {
    const html = render({ symbol: "planet-wrul", height: 104, name: "Wrul" });
    expect(html).toContain('srcSet="/worlds/wrul-256.png 256w, /worlds/wrul-512.png 512w"');
    expect(html).toContain('width="80"');
  });

  it('uses alt="" when the name is shown next to it', () => {
    expect(render({ symbol: "planet-wrul", height: 32, name: "Wrul", decorative: true })).toContain('alt=""');
  });

  it("still draws the old line icons", () => {
    const html = render({ symbol: "star", height: 32, name: "Old world", color: "#7E57C2" });
    expect(html).not.toContain("<img");
    expect(html).toContain('aria-label="Old world symbol"');
    expect(html).toContain("--world:#7E57C2");
  });
});
