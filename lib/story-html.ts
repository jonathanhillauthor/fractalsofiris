import sanitizeHtml from "sanitize-html";

// Story text is stored and shown as a small, safe subset of HTML:
// paragraphs, two heading levels, bold, italic, line breaks, block quotes and
// scene breaks (<hr>). Everything else (scripts, styles, links, images,
// attributes) is removed. Used when saving (admin) and again when showing
// (reader), so nothing unsafe can reach a reader's browser.

const ALLOWED_TAGS = ["p", "h2", "h3", "strong", "em", "br", "hr", "blockquote"];

// Lines that writers use to mark a scene break: *** / * * * / # / ~ / ⁂ / ---
const SCENE_BREAK = /^\s*(?:[*#~•·⁂§]\s*){1,5}$|^\s*-{3,}\s*$|^\s*_{3,}\s*$/;

export function sanitizeStoryHtml(html: string) {
  const clean = sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {},
    // Drop the contents of these entirely, not just the tags.
    nonTextTags: ["style", "script", "textarea", "option", "noscript", "title", "head"],
    transformTags: {
      h1: "h2",
      h4: "h3",
      h5: "h3",
      h6: "h3",
      b: "strong",
      i: "em",
      div: "p",
      section: "p",
      article: "p",
      li: "p",
      pre: "p",
    },
    exclusiveFilter: (frame) =>
      // Empty paragraphs and headings (often left by Word) are removed.
      ["p", "h2", "h3", "strong", "em", "blockquote"].includes(frame.tag) &&
      !frame.text.trim() &&
      !frame.mediaChildren.length,
  });

  return clean
    // Plain HTML5 style for empty tags: <br>, <hr>.
    .replace(/<(br|hr) \/>/g, "<$1>")
    // A paragraph that only contains a scene-break marker becomes <hr>.
    .replace(/<p>([^<]*)<\/p>/g, (match, text: string) =>
      SCENE_BREAK.test(text.replace(/&nbsp;/g, " ")) ? "<hr>" : match,
    )
    // Paragraphs left with only line breaks.
    .replace(/<p>(\s|<br\s*\/?>)*<\/p>/g, "")
    // Several scene breaks in a row are one scene break.
    .replace(/(<hr\s*\/?>\s*){2,}/g, "<hr>")
    .trim();
}

/** Plain text from story HTML (for excerpts and emails). */
export function storyHtmlToText(html: string) {
  // Space between blocks, so "<h2>One</h2><p>Two" reads "One Two".
  const spaced = html.replace(/<\/(p|h2|h3|blockquote)>|<br\s*\/?>|<hr\s*\/?>/gi, "$& ");
  return sanitizeHtml(spaced, { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
