import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

// Standard page frame: centred column with a headline title.
export function Page({
  title,
  description,
  width = "md",
  actions,
  children,
  className,
}: {
  title?: ReactNode;
  description?: ReactNode;
  width?: "sm" | "md" | "lg";
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const max = { sm: "max-w-md", md: "max-w-3xl", lg: "max-w-6xl" }[width];
  return (
    <div className={cn("mx-auto w-full px-4 py-8 sm:px-6 sm:py-10", max, className)}>
      {(title || actions) && (
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            {title && <h1 className="type-headline-large text-on-surface">{title}</h1>}
            {description && <p className="type-body-large text-on-surface-variant">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

// Inline message box: error, success or plain information.
export function Notice({
  tone = "info",
  children,
  className,
  role,
}: {
  tone?: "info" | "error" | "success";
  children: ReactNode;
  className?: string;
  role?: "alert" | "status";
}) {
  const styles = {
    info: "bg-surface-container-high text-on-surface",
    error: "bg-error-container text-on-error-container",
    success: "bg-secondary-container text-on-secondary-container",
  }[tone];
  return (
    <div role={role} className={cn("rounded-sm px-4 py-3 type-body-medium", styles, className)}>
      {children}
    </div>
  );
}
