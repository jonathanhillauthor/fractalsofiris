"use client";

import { ArrowRight, Check, CircleCheckBig } from "lucide-react";
import { useState } from "react";
import { finishStoryAction, unfinishStoryAction } from "@/app/stories/actions";
import { Button, buttonClasses, LinkButton } from "@/components/ui/button";
import { useSnackbar } from "@/components/ui/snackbar";
import { useReadingSession } from "./reading-session";

// "Finish reading" at the end of a story (signed-in readers). Marks it
// finished, clears its bookmarks, offers Undo, then points to the next story
// in the storyline. On a finished story: "Finished ✓" and "Mark as not finished".
export function FinishReading({ next }: { next?: { slug: string; title: string } | null }) {
  const session = useReadingSession();
  const show = useSnackbar();
  const [busy, setBusy] = useState(false);
  const [justFinished, setJustFinished] = useState(false);
  if (!session) return null;
  const { storyId, finished, setFinished, manualIndex } = session;

  async function finish() {
    setBusy(true);
    // The bookmark before finishing, restored by Undo.
    const before = manualIndex;
    const result = await finishStoryAction(storyId);
    setBusy(false);
    if (!result.ok) {
      show(result.error);
      return;
    }
    setFinished(true);
    setJustFinished(true);
    show("Marked as finished", {
      label: "Undo",
      onClick: async () => {
        const undo = await unfinishStoryAction(storyId, result.snapshot);
        if (!undo.ok) return show(undo.error);
        setFinished(false, before);
        setJustFinished(false);
      },
    });
  }

  async function unfinish() {
    setBusy(true);
    const result = await unfinishStoryAction(storyId);
    setBusy(false);
    if (!result.ok) return show(result.error);
    setFinished(false);
    setJustFinished(false);
    show("Marked as not finished");
  }

  return (
    <section aria-label="Finish reading" className="mt-8 flex flex-col items-center gap-3 text-center">
      {finished ? (
        <>
          <p className={buttonClasses("tonal", "pointer-events-none")}>
            Finished
            <Check size={18} aria-hidden="true" />
          </p>
          <Button variant="text" onClick={unfinish} disabled={busy}>
            Mark as not finished
          </Button>
          {justFinished && next && (
            <LinkButton href={`/stories/${next.slug}`} variant="outlined" icon={<ArrowRight size={18} />} className="mt-2">
              Up next: {next.title}
            </LinkButton>
          )}
        </>
      ) : (
        <Button onClick={finish} disabled={busy} icon={<CircleCheckBig size={18} />}>
          Finish reading
        </Button>
      )}
    </section>
  );
}
