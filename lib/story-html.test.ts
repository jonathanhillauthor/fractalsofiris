import { describe, expect, it } from "vitest";
import { sanitizeStoryHtml, storyHtmlToText } from "./story-html";

describe("sanitizeStoryHtml", () => {
  it("keeps the formatting stories use", () => {
    const html = "<h2>One</h2><p>It was <strong>warm</strong> and <em>quiet</em>.<br>Still.</p><hr><blockquote><p>A letter</p></blockquote>";
    expect(sanitizeStoryHtml(html)).toBe(html);
  });

  it("removes scripts, styles, event handlers, links and images", () => {
    const dirty =
      '<p onclick="steal()">Hi <a href="javascript:alert(1)">there</a><img src=x onerror=alert(1)></p><script>alert(1)</script><style>p{}</style><iframe src="//evil"></iframe>';
    const clean = sanitizeStoryHtml(dirty);
    expect(clean).toBe("<p>Hi there</p>");
    expect(clean).not.toMatch(/script|onclick|onerror|href|img|iframe|style/i);
  });

  it("maps other tags to the ones we keep", () => {
    expect(sanitizeStoryHtml("<h1>Title</h1><h4>Small</h4><b>bold</b><i>it</i><div>Block</div>")).toBe(
      "<h2>Title</h2><h3>Small</h3><strong>bold</strong><em>it</em><p>Block</p>",
    );
  });

  it("drops empty paragraphs and attributes", () => {
    expect(sanitizeStoryHtml('<p class="MsoNormal" style="x">Text</p><p></p><p>&nbsp;</p><p><br></p>')).toBe("<p>Text</p>");
  });

  it("turns scene-break markers into <hr>, and merges repeated breaks", () => {
    for (const marker of ["***", "* * *", "#", "⁂", "---", "~"]) {
      expect(sanitizeStoryHtml(`<p>Before</p><p>${marker}</p><p>After</p>`)).toBe("<p>Before</p><hr><p>After</p>");
    }
    expect(sanitizeStoryHtml("<p>A</p><hr><hr><p>B</p>")).toBe("<p>A</p><hr><p>B</p>");
  });

  it("does not treat ordinary short paragraphs as scene breaks", () => {
    expect(sanitizeStoryHtml("<p>No.</p><p>#1</p>")).toBe("<p>No.</p><p>#1</p>");
  });
});

describe("storyHtmlToText", () => {
  it("gives plain text", () => {
    expect(storyHtmlToText("<h2>One</h2><p>It was&nbsp;<em>warm</em>.</p>")).toBe("One It was warm.");
  });
});
