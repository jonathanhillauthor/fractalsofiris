import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

// Material 3 common buttons. Pass `href` to render a link that looks like a button.
export type ButtonVariant = "filled" | "tonal" | "outlined" | "text" | "elevated" | "danger";

const base =
  "state-layer inline-flex h-10 shrink-0 cursor-pointer select-none items-center justify-center gap-2 rounded-full px-6 type-label-large whitespace-nowrap transition-shadow " +
  "disabled:cursor-not-allowed disabled:shadow-none aria-disabled:pointer-events-none";

const variants: Record<ButtonVariant, string> = {
  filled:
    "bg-primary text-on-primary hover:shadow-e1 disabled:bg-on-surface/12 disabled:text-on-surface/38",
  tonal:
    "bg-secondary-container text-on-secondary-container hover:shadow-e1 disabled:bg-on-surface/12 disabled:text-on-surface/38",
  outlined:
    "border border-outline text-primary disabled:border-on-surface/12 disabled:text-on-surface/38",
  text: "px-3 text-primary disabled:text-on-surface/38",
  elevated:
    "bg-surface-container-low text-primary shadow-e1 hover:shadow-e2 disabled:bg-on-surface/12 disabled:text-on-surface/38",
  danger:
    "bg-error text-on-error hover:shadow-e1 disabled:bg-on-surface/12 disabled:text-on-surface/38",
};

export function buttonClasses(variant: ButtonVariant = "filled", className?: string) {
  return cn(base, variants[variant], className);
}

type CommonProps = { variant?: ButtonVariant; icon?: ReactNode; className?: string; children: ReactNode };

export function Button({
  variant,
  icon,
  className,
  children,
  type = "button",
  ...props
}: CommonProps & Omit<ComponentProps<"button">, "children">) {
  return (
    <button type={type} className={buttonClasses(variant, cn(icon ? "pl-4" : "", className))} {...props}>
      {icon && <span aria-hidden="true" className="-ml-1 flex size-[18px] items-center">{icon}</span>}
      {children}
    </button>
  );
}

export function LinkButton({
  variant,
  icon,
  className,
  children,
  ...props
}: CommonProps & Omit<ComponentProps<typeof Link>, "children" | "className">) {
  return (
    <Link className={buttonClasses(variant, cn(icon ? "pl-4" : "", className))} {...props}>
      {icon && <span aria-hidden="true" className="-ml-1 flex size-[18px] items-center">{icon}</span>}
      {children}
    </Link>
  );
}

// Round icon-only button. `label` is read out by screen readers.
export function IconButton({
  label,
  variant = "standard",
  className,
  children,
  type = "button",
  ...props
}: {
  label: string;
  variant?: "standard" | "filled" | "tonal" | "outlined";
  children: ReactNode;
} & Omit<ComponentProps<"button">, "children" | "aria-label">) {
  const styles = {
    standard: "text-on-surface-variant",
    filled: "bg-primary text-on-primary",
    tonal: "bg-secondary-container text-on-secondary-container",
    outlined: "border border-outline text-on-surface-variant",
  }[variant];
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "state-layer inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full disabled:cursor-not-allowed disabled:text-on-surface/38",
        styles,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
