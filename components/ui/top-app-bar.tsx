import type { ReactNode } from "react";

// Material 3 small top app bar: leading content (menu button, logo, title),
// the main navigation in the middle on wide screens, and actions on the right.
export function TopAppBar({ leading, nav, actions }: { leading: ReactNode; nav?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface-container text-on-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-1">{leading}</div>
        {nav && <div className="hidden flex-1 justify-center md:flex">{nav}</div>}
        <div className="ml-auto flex items-center gap-1">{actions}</div>
      </div>
    </header>
  );
}
