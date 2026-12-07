import { escapeHtml } from "./plain-text";

// Rebuilds paragraphs from the positioned text a PDF contains. PDFs have no
// notion of paragraphs, only lines at positions, so this guesses:
//   * a new paragraph starts after a bigger-than-usual gap, at an indented
//     line, or after a short line that ends a sentence;
//   * larger-than-body text on a short line is a heading;
//   * lines that are only a page number are dropped;
//   * words hyphenated across lines are joined again.

export type PdfTextItem = { str: string; x: number; y: number; width: number; fontSize: number; hasEOL?: boolean };

type Line = { text: string; x: number; y: number; right: number; fontSize: number; page: number };

const median = (values: number[]) => {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

function toLines(pages: PdfTextItem[][]): Line[] {
  const lines: Line[] = [];
  pages.forEach((items, page) => {
    const pageLines: { y: number; items: PdfTextItem[] }[] = [];
    for (const item of items) {
      if (!item.str.trim()) continue;
      const tolerance = Math.max(2, item.fontSize * 0.4);
      const line = pageLines.find((l) => Math.abs(l.y - item.y) <= tolerance);
      if (line) line.items.push(item);
      else pageLines.push({ y: item.y, items: [item] });
    }
    pageLines
      .sort((a, b) => b.y - a.y) // PDF y grows upwards: top of page first
      .forEach(({ y, items: lineItems }) => {
        lineItems.sort((a, b) => a.x - b.x);
        let text = "";
        let lastRight = -Infinity;
        for (const it of lineItems) {
          const gap = it.x - lastRight;
          if (text && gap > it.fontSize * 0.15 && !text.endsWith(" ") && !it.str.startsWith(" ")) text += " ";
          text += it.str;
          lastRight = it.x + it.width;
        }
        lines.push({
          text: text.replace(/\s+/g, " ").trim(),
          x: lineItems[0].x,
          y,
          right: lastRight,
          fontSize: median(lineItems.map((i) => i.fontSize)),
          page,
        });
      });
  });
  return lines.filter((l) => l.text);
}

const PAGE_NUMBER = /^(page\s*)?\d{1,4}(\s*(of|\/)\s*\d{1,4})?$/i;
const ENDS_SENTENCE = /[.!?…:"”’)\]]$/;

export function pdfItemsToHtml(pages: PdfTextItem[][]) {
  const lines = toLines(pages).filter((l) => !PAGE_NUMBER.test(l.text));
  if (!lines.length) return "";

  const bodySize = median(lines.map((l) => l.fontSize));
  const body = lines.filter((l) => Math.abs(l.fontSize - bodySize) < bodySize * 0.1);
  const gaps: number[] = [];
  for (let i = 1; i < body.length; i++) {
    if (body[i].page === body[i - 1].page) {
      const gap = body[i - 1].y - body[i].y;
      if (gap > 0) gaps.push(gap);
    }
  }
  const lineGap = median(gaps) || bodySize * 1.2;
  const leftMargin = median(body.map((l) => Math.round(l.x)));
  const fullWidth = Math.max(...body.map((l) => l.right - leftMargin));

  type Block = { kind: "p" | "h"; text: string };
  const blocks: Block[] = [];
  let current: Block | null = null;
  let prev: Line | null = null;

  for (const line of lines) {
    const isHeading = line.fontSize > bodySize * 1.15 && line.text.length < 100;
    let startNew = !current || isHeading || current.kind === "h";
    if (!startNew && prev) {
      const samePage = prev.page === line.page;
      const gap = samePage ? prev.y - line.y : lineGap;
      const indented = line.x > leftMargin + bodySize * 0.8;
      const prevShort = prev.right - leftMargin < fullWidth * 0.8;
      startNew =
        (samePage && gap > lineGap * 1.4) ||
        indented ||
        (prevShort && ENDS_SENTENCE.test(prev.text)) ||
        (!samePage && ENDS_SENTENCE.test(prev.text) && prevShort);
    }
    if (startNew) {
      current = { kind: isHeading ? "h" : "p", text: line.text };
      blocks.push(current);
    } else if (current) {
      // Re-join a word hyphenated across lines ("remem-" + "ber").
      if (/[a-z]-$/.test(current.text) && /^[a-z]/.test(line.text)) current.text = current.text.slice(0, -1) + line.text;
      else current.text += " " + line.text;
    }
    prev = line;
  }

  return blocks
    .map((b) => (b.kind === "h" ? `<h2>${escapeHtml(b.text)}</h2>` : `<p>${escapeHtml(b.text)}</p>`))
    .join("");
}
