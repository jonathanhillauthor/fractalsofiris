// Numbers the top-level blocks of (already sanitised) story HTML with
// data-block="N", so the reader can find paragraphs to bookmark and jump to,
// and lists each block's snippet and word count.
//
// Sanitised story HTML only has a few tags (see lib/story-html.ts) and no
// attributes, so a small tag scanner is enough: no HTML parser needed.

import { makeSnippet, wordCount, type BlockInfo } from "./position";

const BLOCK_TAGS = new Set(["p", "h2", "h3", "blockquote", "hr"]);
const VOID_TAGS = new Set(["hr", "br"]);

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  ndash: "–",
  mdash: "—",
  hellip: "…",
};

function decodeEntities(text: string) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const n = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

function blockText(html: string) {
  // Bold/italic tags can sit inside a word ("don<em>'</em>t"), so they vanish;
  // line breaks and inner paragraphs separate words.
  return decodeEntities(html.replace(/<\/?(strong|em)>/gi, "").replace(/<[^>]*>/g, " "));
}

export function numberBlocks(cleanHtml: string): { html: string; blocks: BlockInfo[] } {
  const blocks: BlockInfo[] = [];
  let out = "";
  let last = 0;
  let depth = 0;
  let blockStart = -1;

  const tag = /<(\/?)([a-z][a-z0-9]*)\b[^>]*>/gi;
  for (let m = tag.exec(cleanHtml); m; m = tag.exec(cleanHtml)) {
    const closing = m[1] === "/";
    const name = m[2].toLowerCase();
    if (!BLOCK_TAGS.has(name)) continue;

    if (!closing && depth === 0) {
      // A new top-level block: add its number.
      out += cleanHtml.slice(last, m.index) + m[0].replace(/^<([a-z0-9]+)/i, `<$1 data-block="${blocks.length}"`);
      last = m.index + m[0].length;
      blockStart = last;
      // Recorded straight away, so the numbering can't drift; filled in at the end tag.
      blocks.push({ snippet: "", words: 0 });
      if (!VOID_TAGS.has(name)) depth = 1;
      continue;
    }
    if (VOID_TAGS.has(name)) continue;
    if (!closing) depth++;
    else if (depth > 0) {
      depth--;
      if (depth === 0) {
        const text = blockText(cleanHtml.slice(blockStart, m.index));
        blocks[blocks.length - 1] = { snippet: makeSnippet(text), words: wordCount(text) };
      }
    }
  }
  out += cleanHtml.slice(last);
  return { html: out, blocks };
}
