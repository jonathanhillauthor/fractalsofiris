import { cache } from "react";
import { sanitizeStoryHtml } from "@/lib/story-html";
import { numberBlocks } from "./blocks";

/**
 * Story HTML ready for the reader: sanitised, with each top-level block
 * numbered (data-block="N"), plus each block's snippet and word count.
 * Cached per request, because the page and the reader both need it.
 */
export const prepareStoryText = cache((html: string) => numberBlocks(sanitizeStoryHtml(html)));
