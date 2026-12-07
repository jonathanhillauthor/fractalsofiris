// Turns a title into a web-address-friendly name: "The First Door!" -> "the-first-door".
export function slugify(text: string, maxLength = 80) {
  const slug = text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
  return slug || "untitled";
}

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
