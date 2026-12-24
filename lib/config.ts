// Site-wide settings that aren't secret. Change them here.

/** Words on one "page" when we show how long a story is. */
export const WORDS_PER_PAGE = 250;

/** Page count shown to readers: words / WORDS_PER_PAGE, rounded up, at least 1. */
export function pageCount(wordCount: number) {
  return Math.max(1, Math.ceil(Math.max(0, wordCount) / WORDS_PER_PAGE));
}

/** "about 12 pages" / "about 1 page" */
export function pageCountLabel(wordCount: number) {
  const pages = pageCount(wordCount);
  return `about ${pages} ${pages === 1 ? "page" : "pages"}`;
}

/** "Year 12" / "Year 12.5": when a story takes place, on the Fractals Map's calendar. */
export function storyYearLabel(year: number) {
  return `Year ${year}`;
}

/** Counts the words in story text (HTML tags are ignored). */
export function countWords(html: string) {
  const text = html
    .replace(/<[^>]*>/g, " ")
    // Apostrophes written as entities stay inside their word ("wasn&rsquo;t");
    // any other entity (dashes, spaces, quotes) separates words.
    .replace(/&(rsquo|apos|#39|#8217);/gi, "'")
    .replace(/&[a-z]+;|&#\d+;/gi, " ");
  const words = text.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu);
  return words ? words.length : 0;
}

/** The site's public address, used in emails. Falls back to localhost for development. */
export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}
