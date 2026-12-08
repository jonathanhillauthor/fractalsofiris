// Takes screenshots of pages at phone and desktop widths in light and dark
// mode, using the Chrome installed on this computer (no browser download).
// Usage: node scripts/screenshot.mjs http://localhost:3100 home login signup
// ("home" or "" is the home page; leave off the leading slash).
// Output: .screenshots/<page>-<width>-<theme>.png (git-ignored).
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const [base, ...paths] = process.argv.slice(2);
const widths = (process.env.WIDTHS ?? "360,1280").split(",").map(Number);
const themes = (process.env.THEMES ?? "light,dark").split(",");
mkdirSync(".screenshots", { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
for (const theme of themes) {
  for (const width of widths) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme });
    if (process.env.COOKIE) {
      const [name, ...rest] = process.env.COOKIE.split("=");
      await context.addCookies([{ name, value: rest.join("="), url: base }]);
    }
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && errors.push(m.text()));
    page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
    for (const path of paths) {
      await page.goto(`${base}/${path === "home" ? "" : path.replace(/^\/+/, "")}`, { waitUntil: "networkidle" });
      const file = `.screenshots/${path.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "home"}-${width}-${theme}.png`;
      await page.screenshot({ path: file, fullPage: process.env.FULL !== "0" });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      console.log(`${file}${overflow ? "  ⚠ horizontal overflow" : ""}`);
    }
    if (errors.length) console.log("  browser errors:", [...new Set(errors)].join(" | "));
    await context.close();
  }
}
await browser.close();
