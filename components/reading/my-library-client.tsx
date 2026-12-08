"use client";

import { use, useMemo, useState, type ReactNode } from "react";
import { SavedStoreContext, type SavedStore } from "./save-story-button";

// My Library's browser-side helpers: one shared record of which stories are
// starred (so a story in both sections shows the same star), and the Saved
// stories list, which hides a story as soon as it's un-starred (Undo in the
// snackbar brings it back).

export function SavedStoreProvider({ initial, children }: { initial: Record<string, boolean>; children: ReactNode }) {
  const [saved, setSaved] = useState(initial);
  const store = useMemo<SavedStore>(
    () => ({
      isSaved: (id) => saved[id],
      setSaved: (id, value) => setSaved((current) => ({ ...current, [id]: value })),
    }),
    [saved],
  );
  return <SavedStoreContext value={store}>{children}</SavedStoreContext>;
}

export function SavedList({ items, empty }: { items: { id: string; card: ReactNode }[]; empty: ReactNode }) {
  const store = use(SavedStoreContext);
  const isHidden = (id: string) => store?.isSaved(id) === false;
  if (items.every((item) => isHidden(item.id))) return empty;
  return (
    <ol className="grid gap-6 md:grid-cols-2">
      {items.map((item) => (
        <li key={item.id} hidden={isHidden(item.id)}>
          {item.card}
        </li>
      ))}
    </ol>
  );
}
