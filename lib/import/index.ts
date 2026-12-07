import "server-only";
import mammoth from "mammoth";
import { extractTextItems, getDocumentProxy } from "unpdf";
import { sanitizeStoryHtml } from "@/lib/story-html";
import { pdfItemsToHtml } from "./pdf-paragraphs";

export const MAX_IMPORT_BYTES = 3.5 * 1024 * 1024;

// Word styles mapped to our two heading levels; everything else becomes paragraphs.
const DOCX_STYLE_MAP = [
  "p[style-name='Title'] => h2:fresh",
  "p[style-name='Heading 1'] => h2:fresh",
  "p[style-name='Heading 2'] => h3:fresh",
  "p[style-name='Heading 3'] => h3:fresh",
  "p[style-name='Subtitle'] => h3:fresh",
  "r[style-name='Strong'] => strong",
  "r[style-name='Emphasis'] => em",
];

export type ImportResult = { html: string; warnings: string[] };

/** .docx: keeps paragraphs, headings, bold and italics. Images are dropped for now. */
export async function importDocx(buffer: Buffer): Promise<ImportResult> {
  const result = await mammoth.convertToHtml(
    { buffer },
    {
      styleMap: DOCX_STYLE_MAP,
      // Images are left out (not supported yet).
      convertImage: mammoth.images.imgElement(async () => ({ src: "" })),
    },
  );
  const hadImages = /<img/i.test(result.value);
  const warnings = hadImages ? ["Images in the document were left out (not supported yet)."] : [];
  return { html: sanitizeStoryHtml(result.value), warnings };
}

/** .pdf: extracts the text and rebuilds paragraphs as well as it can. */
export async function importPdf(buffer: Buffer): Promise<ImportResult> {
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const { items } = await extractTextItems(pdf);
  const html = sanitizeStoryHtml(pdfItemsToHtml(items));
  const warnings = [
    "PDFs don't record paragraphs, so they were rebuilt from the layout. Please check paragraph breaks, italics and headings.",
  ];
  if (!html) warnings.unshift("No text was found. If the PDF is a scan (a picture of pages), it can't be imported.");
  return { html, warnings };
}

export async function importStoryFile(file: File): Promise<ImportResult> {
  if (file.size > MAX_IMPORT_BYTES) throw new Error("That file is over 3.5 MB. Try saving it without images.");
  const buffer = Buffer.from(await file.arrayBuffer());
  const name = file.name.toLowerCase();
  // Check the file's first bytes too, not just its name.
  const isZip = buffer.subarray(0, 2).toString("latin1") === "PK";
  const isPdf = buffer.subarray(0, 5).toString("latin1") === "%PDF-";
  if (name.endsWith(".docx") && isZip) return importDocx(buffer);
  if (name.endsWith(".pdf") && isPdf) return importPdf(buffer);
  if (name.endsWith(".doc")) throw new Error("Old .doc files aren't supported. Please save it as .docx first.");
  throw new Error("Please choose a .docx or .pdf file.");
}
