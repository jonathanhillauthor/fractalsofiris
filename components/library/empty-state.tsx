import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

// A friendly "nothing here yet" panel.
export function EmptyState({
  icon,
  title,
  children,
  action,
  headingLevel: Heading = "h2",
}: {
  icon?: ReactNode;
  title: string;
  headingLevel?: "h2" | "h3";
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Card variant="filled" className="flex flex-col items-center gap-3 px-6 py-10 text-center">
      {icon && (
        <span aria-hidden="true" className="text-secondary">
          {icon}
        </span>
      )}
      <Heading className="type-title-large">{title}</Heading>
      {children && <p className="max-w-md type-body-medium text-on-surface-variant">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </Card>
  );
}
