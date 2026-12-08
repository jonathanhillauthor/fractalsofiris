// Turns pasted plain text into story HTML. Blank lines separate paragraphs;
// if the text has no blank lines at all, every line is its own paragraph.
// Lines that are only "***", "#", "⁂" etc. become scene breaks (in the sanitiser).

export function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function plainTextToHtml(text: string) {
  const normalized = text.replace(/\r\n?/g, "\n").replace(/ /g, " ").trim();
  if (!normalized) return "";
  const hasBlankLines = /\n\s*\n/.test(normalized);
  const blocks = hasBlankLines ? normalized.split(/\n\s*\n/) : normalized.split("\n");
  return blocks
    .map((block) => block.split("\n").map((l) => l.trim()).filter(Boolean).join(" "))
    .filter(Boolean)
    .map((block) => `<p>${escapeHtml(block)}</p>`)
    .join("");
}
