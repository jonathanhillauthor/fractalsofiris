"use client";

import { useActionState, useState, type ReactNode } from "react";
import { Notice } from "@/components/site/page";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/cn";
import { createStory } from "../actions";

// Step 1 of a new story: where it goes, its title and summary, and its text
// (pasted, imported from a file, or added later in the editor).
export function NewStoryForm({ storylineSelect, details }: { storylineSelect: ReactNode; details: ReactNode }) {
  const [state, action, pending] = useActionState(createStory, {});
  const [source, setSource] = useState<"paste" | "file" | "later">("paste");
  const tab = (value: typeof source, label: string) => (
    <button
      type="button"
      aria-pressed={source === value}
      onClick={() => setSource(value)}
      className={cn(
        "state-layer h-10 cursor-pointer rounded-full px-4 type-label-large",
        source === value ? "bg-secondary-container text-on-secondary-container" : "text-on-surface-variant",
      )}
    >
      {label}
    </button>
  );

  return (
    <form action={action} className="flex flex-col gap-5">
      {storylineSelect}
      <TextField name="title" label="Title" maxLength={200} required />
      <TextField name="summary" label="Brief summary (shown on the story card)" multiline rows={3} maxLength={600} />
      {details}

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 type-title-medium">Story text</legend>
        <div role="group" aria-label="How to add the text" className="flex flex-wrap gap-2">
          {tab("paste", "Paste text")}
          {tab("file", "Import a file")}
          {tab("later", "Add it later")}
        </div>
        {source === "paste" && (
          <TextField
            name="pasted"
            label="Paste the story here"
            multiline
            rows={12}
            supportingText="Leave a blank line between paragraphs. A line with just *** becomes a scene break. You can format it in the editor next."
          />
        )}
        {source === "file" && (
          <div className="flex flex-col gap-1">
            <label htmlFor="story-file" className="type-body-medium font-medium text-on-surface-variant">
              Word (.docx) or PDF file, up to 3.5 MB
            </label>
            <input
              id="story-file"
              name="file"
              type="file"
              required
              accept=".docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="type-body-medium file:mr-3 file:h-10 file:cursor-pointer file:rounded-full file:border file:border-outline file:bg-transparent file:px-4 file:text-primary"
            />
            <p className="type-body-small text-on-surface-variant">
              Paragraphs, headings, bold and italics are kept. Images are left out for now.
            </p>
          </div>
        )}
      </fieldset>

      <Button type="submit" disabled={pending} className="self-start">
        {pending ? (source === "file" ? "Importing…" : "Creating…") : "Create draft and open the editor"}
      </Button>
      {state.error && (
        <Notice tone="error" role="alert">
          {state.error}
        </Notice>
      )}
    </form>
  );
}
