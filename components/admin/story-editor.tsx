"use client";

import dynamic from "next/dynamic";

// The editor only runs in the browser (it can't be prerendered on the server).
export const StoryEditor = dynamic(() => import("./story-editor-inner"), {
  ssr: false,
  loading: () => (
    <div className="story-text min-h-[50vh] rounded-sm border border-outline px-6 py-4 text-on-surface-variant">
      Loading the editor…
    </div>
  ),
});
