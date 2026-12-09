# 0026: Planet icons as world symbols, through one registry and one component

**Status:** Accepted
**Date:** 2026-12-08

## Context

Work order 5 replaces the placeholder line icons (lucide `star`, `leaf`, …) with Jonathan's carved planet icons. Each planet comes as four transparent PNGs, portrait ovals at 10:13: a **bold** version at 64 and 128 px wide for small sizes, and a **detailed** version (granite texture, glow) at 256 and 512 px. Symbols were drawn in several places with a helper in `lib/world-symbols.ts` and a `WorldSymbol` circle in `components/world/WorldFrame.tsx`.

## Decision

- **Files:** the 48 PNGs are copied to `public/worlds/` with their original names. The copies in `docs/instructions/planet-icons/` were already committed before this run (`docs/instructions` is not git-ignored). They stay: git stores identical files once, so the repo doesn't grow, and the folder is deleted with the work order anyway. The SVG versions are not used.
- **Registry:** `lib/worlds/symbols.ts` replaces `lib/world-symbols.ts`. Each key maps to either `{ kind: "planet", images: { smallest, small, large, largest } }` or `{ kind: "icon", Icon }` (lucide). The 12 `planet-*` keys come first, in world order; the 24 lucide keys stay so existing data never breaks. Unknown keys fall back to Sparkles.
- **One component:** `components/world/WorldSymbol.tsx` with props `symbol`, `height` (CSS px), `name` (alt text `"{name} symbol"`), `decorative` (alt `""` when the name is right next to it) and an optional `color` for line icons. The old `WorldSymbol` in `WorldFrame.tsx` and `SymbolIcon` are removed.
- **Size rule:** height ≤ 64 px uses the bold pair (64w, 128w); taller uses the detailed pair (256w, 512w). Width is always `round(height × 10/13)`, and the image is given exact width and height, so it's never stretched or cropped.
- **Plain `<img>` with `srcset`/`sizes`**, not `next/image`. The files are already the sizes we need, so Next's image optimiser would only add a server round-trip and cache entries. The browser picks the 1× or 2× file for the screen.

## Alternatives considered

- **`next/image`:** handles srcset automatically, but would re-encode files that are already optimised and would choose from its own size list rather than bold vs detailed. The bold/detailed switch is a design choice, not just a resolution one.
- **SVG versions:** 200–300 KB each, far heavier than the PNGs.
- **Dropping the lucide icons:** simpler, but a world still set to `star` (e.g. if the SQL hasn't been run yet) would lose its symbol.
- **Removing the PNGs from `docs/instructions` and git-ignoring them:** no saving (git deduplicates), and it would rewrite a committed folder for nothing.

## Consequences

- To add a planet, put its four PNGs in `public/worlds/` and add one `planet(...)` line to the registry. A unit test checks that every planet key points to existing files of the right pixel sizes.
- Every place that shows a symbol must use `WorldSymbol`; the size passed in decides which files load.
