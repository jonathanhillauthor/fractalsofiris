# Progress log: Real world names, colours and carved icons

Work order: [2026-12-09-world-names-and-icons.md](../instructions/2026-12-09-world-names-and-icons.md). Branch: `world-names-and-icons` (not pushed, merged or deployed).

## Before stage 1

- **Starting branch:** `bookmarks-library-map` exists and is **not merged into `main`**, so `world-names-and-icons` was made from it (at `a2ab569`, "save work before world names run"). It also contains work orders 3 and 4.
- Working tree was clean.
- Still no Docker on this computer, so there's no local Supabase. Migrations are tested in PGlite, as in decision 0013.

## Stage 1: Assets and symbol registry

**Done**
- Checked all 48 PNGs: right widths and heights (64×83, 128×166, 256×333, 512×666), transparent (RGBA). Copied them to `public/worlds/` with their names unchanged. The SVGs were not used.
- `docs/instructions` is **not** git-ignored, and the icons there were already committed (`a2ab569`). I left them as they are: git stores identical files only once, so the copy in `public/worlds/` adds no size.
- New registry `lib/worlds/symbols.ts`: the 12 `planet-*` keys first (world order), then the 24 original lucide icons. It also holds the size rule (≤ 64 px tall → bold 64/128 files, taller → detailed 256/512 files) and the 10:13 width.
- New component `components/world/WorldSymbol.tsx` (symbol, height, name, decorative, colour). Planets are drawn as `<img>` with `srcset`/`sizes` and an exact width and height. Line icons keep their old coloured circle.
- Tests `lib/worlds/symbols.test.ts` (11): the key order; every planet key points at 4 existing files with the right pixel sizes; the size rule at 16–64 px and 65–666 px; the 10:13 ratio; keys fit the database check; and the component's output (bold vs detailed files, width, alt text, old icons).
- Decision [0026](../models/0026-planet-icons-and-world-symbol.md).
- Lint, types, tests (125) and build pass.

**Not yet:** the old `lib/world-symbols.ts` is still used by the existing pages. Stage 3 switches them over and removes it.

**Problems:** none.
