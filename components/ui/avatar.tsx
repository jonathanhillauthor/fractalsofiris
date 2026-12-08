import { cn } from "@/lib/cn";

// Round profile picture, or the first letter of the name when there's no picture.
export function Avatar({
  src,
  name,
  size = 32,
  alt = "",
  className,
}: {
  src?: string | null;
  /** Leave empty when a name is shown next to the picture. */
  alt?: string;
  name?: string | null;
  size?: 24 | 32 | 40 | 80;
  className?: string;
}) {
  const sizeClass = { 24: "size-6 type-label-small", 32: "size-8 type-label-large", 40: "size-10 type-title-medium", 80: "size-20 type-headline-medium" }[size];
  if (src) {
    return (
      // Plain <img>: avatars are small, and this avoids image-optimisation limits.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className={cn("shrink-0 rounded-full object-cover", sizeClass, className)} />
    );
  }
  const initial = (name?.trim()[0] ?? "?").toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container",
        sizeClass,
        className,
      )}
    >
      {initial}
    </span>
  );
}
