import { Document, ImageRun, Packer, Paragraph, HeadingLevel, TextRun } from "docx";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { importDocx, importPdf, importStoryFile } from "./index";
import { pdfItemsToHtml, type PdfTextItem } from "./pdf-paragraphs";
import { plainTextToHtml } from "./plain-text";

describe("plainTextToHtml (pasted text)", () => {
  it("splits on blank lines and joins wrapped lines", () => {
    expect(plainTextToHtml("First line\nstill first.\n\nSecond <para> & more.")).toBe(
      "<p>First line still first.</p><p>Second &lt;para&gt; &amp; more.</p>",
    );
  });
  it("treats every line as a paragraph when there are no blank lines", () => {
    expect(plainTextToHtml("One.\r\nTwo.\r\nThree.")).toBe("<p>One.</p><p>Two.</p><p>Three.</p>");
  });
  it("returns nothing for empty text", () => {
    expect(plainTextToHtml("  \n ")).toBe("");
  });
});

// A tiny 1x1 PNG, to check that images are dropped.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

describe("importDocx", () => {
  it("keeps headings, paragraphs, bold and italics, and drops images", async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ text: "Chapter One", heading: HeadingLevel.HEADING_1 }),
            new Paragraph({ children: [new TextRun("It was "), new TextRun({ text: "warm", bold: true }), new TextRun(".")] }),
            new Paragraph({ children: [new TextRun({ text: "Quietly", italics: true }), new TextRun(", she left.")] }),
            new Paragraph({ children: [new ImageRun({ type: "png", data: PNG, transformation: { width: 10, height: 10 } })] }),
            new Paragraph({ text: "* * *" }),
            new Paragraph({ text: "The end." }),
          ],
        },
      ],
    });
    const buffer = await Packer.toBuffer(doc);
    const { html, warnings } = await importDocx(buffer);
    expect(html).toBe(
      "<h2>Chapter One</h2><p>It was <strong>warm</strong>.</p><p><em>Quietly</em>, she left.</p><hr><p>The end.</p>",
    );
    expect(warnings.join(" ")).toMatch(/Images/);
  });
});

describe("pdfItemsToHtml", () => {
  // Builds fake PDF lines: [text, x, y] at 12pt, 60pt wide per 10 chars.
  const line = (str: string, x: number, y: number, fontSize = 12): PdfTextItem => ({
    str,
    x,
    y,
    fontSize,
    width: str.length * 6,
  });

  it("finds paragraphs from indents, gaps and short sentence-ending lines", () => {
    const page = [
      line("The Door", 72, 760, 20),
      line("The door had been painted shut for as long as anyone could", 72, 720),
      line("remember. It was warm.", 72, 706),
      line("She put her palm against it and felt it breathe, slowly, like", 90, 692),
      line("a sleeping animal, and she was not afraid of it at all, not", 72, 678),
      line("yet.", 72, 664),
      line("In the morning the door was open and the hallway went on", 72, 630),
      line("much further than the house did, long past the garden wall.", 72, 616),
      line("3", 300, 40),
    ];
    expect(pdfItemsToHtml([page])).toBe(
      "<h2>The Door</h2>" +
        "<p>The door had been painted shut for as long as anyone could remember. It was warm.</p>" +
        "<p>She put her palm against it and felt it breathe, slowly, like a sleeping animal, and she was not afraid of it at all, not yet.</p>" +
        "<p>In the morning the door was open and the hallway went on much further than the house did, long past the garden wall.</p>",
    );
  });

  it("joins hyphenated words and continues paragraphs across pages", () => {
    const page1 = [
      line("Nobody lights the lantern on the hill, and nobody can remem-", 72, 720),
      line("ber who did, but every night somebody lights it anyway and", 72, 706),
    ];
    const page2 = [line("the whole valley sees it burn until morning comes again.", 72, 720)];
    expect(pdfItemsToHtml([page1, page2])).toBe(
      "<p>Nobody lights the lantern on the hill, and nobody can remember who did, but every night somebody lights it anyway and the whole valley sees it burn until morning comes again.</p>",
    );
  });
});

describe("importPdf (a real PDF file)", () => {
  it("extracts text and rebuilds paragraphs", async () => {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.TimesRoman);
    const page = pdf.addPage([612, 792]);
    const lines: [string, number, number][] = [
      ["The first paragraph begins here and runs across the whole", 72, 700],
      ["line before it ends.", 72, 685],
      ["A second paragraph starts with an indent and goes on for a", 96, 670],
      ["little while too.", 72, 655],
    ];
    for (const [text, x, y] of lines) page.drawText(text, { x, y, size: 12, font });
    const { html } = await importPdf(Buffer.from(await pdf.save()));
    expect(html).toBe(
      "<p>The first paragraph begins here and runs across the whole line before it ends.</p>" +
        "<p>A second paragraph starts with an indent and goes on for a little while too.</p>",
    );
  });
});

describe("importStoryFile", () => {
  it("rejects files that aren't really .docx or .pdf", async () => {
    await expect(importStoryFile(new File(["hello"], "story.pdf"))).rejects.toThrow(/\.docx or \.pdf/);
    await expect(importStoryFile(new File(["x"], "story.doc"))).rejects.toThrow(/\.docx/);
  });
});
