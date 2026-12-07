import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Unit tests: run with `npm test`. Test files sit next to the code as *.test.ts.
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
      // "server-only" refuses to load outside Next.js; tests may import server code.
      "server-only": fileURLToPath(new URL("./test/empty-module.ts", import.meta.url)),
    },
  },
  test: {
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**"],
    environment: "node",
    passWithNoTests: true,
  },
});
