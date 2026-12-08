import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

// A friendly "nothing here yet" panel.
export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon?: ReactNode;
  title: string;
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
      <h2 className="type-title-large">{title}</h2>
      {children && <p className="max-w-md type-body-medium text-on-surface-variant">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </Card>
  );
}
