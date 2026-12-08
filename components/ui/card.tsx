import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

// Material 3 cards: elevated, filled or outlined.
export function Card({
  variant = "outlined",
  className,
  ...props
}: { variant?: "elevated" | "filled" | "outlined" } & ComponentProps<"div">) {
  const styles = {
    elevated: "bg-surface-container-low shadow-e1",
    filled: "bg-surface-container-highest",
    outlined: "border border-outline-variant bg-surface",
  }[variant];
  return <div className={cn("rounded-md text-on-surface", styles, className)} {...props} />;
}
