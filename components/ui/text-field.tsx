import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

// Material 3 outlined text field (label shown above the box, which stays
// readable and works without JavaScript). Use `multiline` for a textarea.
export const boxClasses =
  "w-full rounded-xs border border-outline bg-transparent px-4 py-3 type-body-large text-on-surface placeholder:text-on-surface-variant " +
  "hover:border-on-surface focus:border-primary focus:outline-2 focus:outline-offset-0 focus:outline-primary " +
  "disabled:border-on-surface/12 disabled:text-on-surface/38 aria-invalid:border-error aria-invalid:focus:outline-error";

type FieldProps = {
  label: ReactNode;
  name: string;
  supportingText?: ReactNode;
  error?: string;
  className?: string;
};

export function FieldWrapper({
  id,
  label,
  supportingText,
  error,
  className,
  children,
}: Omit<FieldProps, "name"> & { id: string; children: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label htmlFor={id} className="type-body-medium font-medium text-on-surface-variant">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-support`} className="type-body-small text-error">
          {error}
        </p>
      ) : supportingText ? (
        <p id={`${id}-support`} className="type-body-small text-on-surface-variant">
          {supportingText}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  name,
  supportingText,
  error,
  className,
  id,
  multiline,
  rows = 4,
  ...props
}: FieldProps & { multiline?: boolean; rows?: number } & Omit<ComponentProps<"input">, "name"> &
  Pick<ComponentProps<"textarea">, "rows">) {
  const fieldId = id ?? `field-${name}`;
  const describedBy = error || supportingText ? `${fieldId}-support` : undefined;
  return (
    <FieldWrapper id={fieldId} label={label} supportingText={supportingText} error={error} className={className}>
      {multiline ? (
        <textarea
          id={fieldId}
          name={name}
          rows={rows}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(boxClasses, "resize-y")}
          {...(props as ComponentProps<"textarea">)}
        />
      ) : (
        <input
          id={fieldId}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(boxClasses, "h-14")}
          {...props}
        />
      )}
    </FieldWrapper>
  );
}

export function Select({
  label,
  name,
  supportingText,
  error,
  className,
  id,
  children,
  ...props
}: FieldProps & Omit<ComponentProps<"select">, "name">) {
  const fieldId = id ?? `field-${name}`;
  return (
    <FieldWrapper id={fieldId} label={label} supportingText={supportingText} error={error} className={className}>
      <select
        id={fieldId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || supportingText ? `${fieldId}-support` : undefined}
        className={cn(boxClasses, "h-14 cursor-pointer bg-surface")}
        {...props}
      >
        {children}
      </select>
    </FieldWrapper>
  );
}

// Material 3 checkbox, built on the native one (keyboard and screen-reader
// support for free), coloured with the theme.
export function Checkbox({
  label,
  className,
  supportingText,
  ...props
}: { label: ReactNode; supportingText?: ReactNode; className?: string } & Omit<ComponentProps<"input">, "type">) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3", className)}>
      <input type="checkbox" className="mt-0.5 size-[18px] shrink-0 cursor-pointer accent-primary" {...props} />
      <span className="flex flex-col type-body-large text-on-surface">
        {label}
        {supportingText && <span className="type-body-small text-on-surface-variant">{supportingText}</span>}
      </span>
    </label>
  );
}
