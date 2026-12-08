"use client";

import { Star } from "lucide-react";
import { createContext, use, useState } from "react";
import { setSavedAction } from "@/app/stories/actions";
import { IconButton } from "@/components/ui/button";
import { useSnackbar } from "@/components/ui/snackbar";
import { cn } from "@/lib/cn";

// The star: saves a story to My Library (or removes it). Used on story cards
// and in the reader's toolbar, for signed-in readers only.
//
// On My Library the same story can appear twice (Continue reading and Saved
// stories), so the page provides a shared store and both stars stay in step.

export type SavedStore = {
  isSaved: (storyId: string) => boolean | undefined;
  setSaved: (storyId: string, saved: boolean) => void;
};
export const SavedStoreContext = createContext<SavedStore | null>(null);

export function SaveStoryButton({
  storyId,
  saved: initial,
  className,
}: {
  storyId: string;
  saved: boolean;
  className?: string;
}) {
  const store = use(SavedStoreContext);
  const show = useSnackbar();
  const [local, setLocal] = useState(initial);
  const saved = store?.isSaved(storyId) ?? local;

  function apply(value: boolean) {
    setLocal(value);
    store?.setSaved(storyId, value);
  }

  async function change(value: boolean, { quiet = false } = {}) {
    apply(value);
    const result = await setSavedAction(storyId, value);
    if (!result.ok) {
      apply(!value);
      show(result.error);
      return;
    }
    if (quiet) return;
    if (value) show("Saved to My Library");
    else show("Removed from My Library", { label: "Undo", onClick: () => change(true, { quiet: true }) });
  }

  return (
    <IconButton
      label={saved ? "Saved" : "Save story"}
      onClick={() => change(!saved)}
      className={cn(saved && "text-world-ink", className)}
    >
      <Star size={22} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
    </IconButton>
  );
}
