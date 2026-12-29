"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  FileUp,
  Heading2,
  Heading3,
  Italic,
  Pilcrow,
  Quote,
  Redo2,
  SeparatorHorizontal,
  Undo2,
} from "lucide-react";
import { useRef, useState, useTransition, type ReactNode } from "react";
import { importStoryText } from "@/app/admin/stories/actions";
import { Notice } from "@/components/site/page";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import { countWords, pageCountLabel } from "@/lib/config";

// A simple rich-text editor for story text: paragraphs, two heading levels,
// bold, italic, quotes and scene breaks. Pasting from Word or a web page
// works; anything else is cleaned out when the story is saved.
// The HTML goes into a hidden form field called `name`.
export default function StoryEditorInner({ name, initialHtml }: { name: string; initialHtml: string }) {
  const [html, setHtml] = useState(initialHtml);
  const [importing, startImport] = useTransition();
  const [importNote, setImportNote] = useState<{ tone: "error" | "success"; text: string; warnings?: string[] } | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        bulletList: false,
        orderedList: false,
        listItem: false,
        listKeymap: false,
        code: false,
        codeBlock: false,
        strike: false,
        link: false,
        underline: false,
      }),
    ],
    content: initialHtml,
    editorProps: {
      // Keep the typing cursor clear of the top bar and the toolbar stuck below it.
      scrollThreshold: { top: 176, right: 0, bottom: 24, left: 0 },
      scrollMargin: { top: 184, right: 5, bottom: 32, left: 5 },
      attributes: {
        class: "story-text min-h-[50vh] max-w-none px-4 py-4 sm:px-6 focus:outline-none",
        "aria-label": "Story text",
        role: "textbox",
        "aria-multiline": "true",
      },
    },
    onUpdate: ({ editor }) => setHtml(editor.getHTML()),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            bold: e.isActive("bold"),
            italic: e.isActive("italic"),
            h2: e.isActive("heading", { level: 2 }),
            h3: e.isActive("heading", { level: 3 }),
            quote: e.isActive("blockquote"),
            paragraph: e.isActive("paragraph"),
            canUndo: e.can().undo(),
            canRedo: e.can().redo(),
          }
        : null,
  });

  function replaceText(newHtml: string) {
    editor?.commands.setContent(newHtml, { emitUpdate: true });
    setHtml(newHtml);
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const data = new FormData();
    data.set("file", file);
    setImportNote(null);
    startImport(async () => {
      const result = await importStoryText(data);
      if (result.error || !result.html) {
        setImportNote({ tone: "error", text: result.error ?? "Nothing was imported." });
        return;
      }
      if (countWords(html) > 0) setPending(result.html);
      else replaceText(result.html);
      setImportNote({ tone: "success", text: result.message ?? "Imported.", warnings: result.warnings });
    });
  }

  const words = countWords(html);
  const tool = (label: string, icon: ReactNode, onClick: () => void, active?: boolean, disabled?: boolean) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled || !editor}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "state-layer inline-flex size-10 cursor-pointer items-center justify-center rounded-full disabled:cursor-not-allowed disabled:text-on-surface/38",
        active ? "bg-secondary-container text-on-secondary-container" : "text-on-surface-variant",
      )}
    >
      {icon}
    </button>
  );
  const chain = () => editor!.chain().focus();

  return (
    <div className="flex flex-col gap-3">
      {/* overflow-clip, not overflow-hidden: "hidden" would make this box the toolbar's
          scroll area, so the toolbar would cover the first lines and not follow the page. */}
      <div className="overflow-clip rounded-sm border border-outline bg-surface focus-within:border-primary focus-within:outline-2 focus-within:outline-primary">
        <div role="toolbar" aria-label="Formatting" className="sticky top-16 z-10 flex flex-wrap items-center gap-0.5 border-b border-outline-variant bg-surface-container px-2 py-1">
          {tool("Paragraph", <Pilcrow size={18} />, () => chain().setParagraph().run(), state?.paragraph)}
          {tool("Heading", <Heading2 size={18} />, () => chain().toggleHeading({ level: 2 }).run(), state?.h2)}
          {tool("Subheading", <Heading3 size={18} />, () => chain().toggleHeading({ level: 3 }).run(), state?.h3)}
          <span aria-hidden="true" className="mx-1 h-6 w-px bg-outline-variant" />
          {tool("Bold (Ctrl+B)", <Bold size={18} />, () => chain().toggleBold().run(), state?.bold)}
          {tool("Italic (Ctrl+I)", <Italic size={18} />, () => chain().toggleItalic().run(), state?.italic)}
          {tool("Quote", <Quote size={18} />, () => chain().toggleBlockquote().run(), state?.quote)}
          {tool("Scene break", <SeparatorHorizontal size={18} />, () => chain().setHorizontalRule().run())}
          <span aria-hidden="true" className="mx-1 h-6 w-px bg-outline-variant" />
          {tool("Undo (Ctrl+Z)", <Undo2 size={18} />, () => chain().undo().run(), false, !state?.canUndo)}
          {tool("Redo", <Redo2 size={18} />, () => chain().redo().run(), false, !state?.canRedo)}
          <div className="ml-auto">
            <Button
              variant="text"
              icon={<FileUp size={18} />}
              disabled={importing}
              onClick={() => fileRef.current?.click()}
            >
              {importing ? "Importing…" : "Import .docx / .pdf"}
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept=".docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={onFile}
            />
          </div>
        </div>
        <EditorContent editor={editor} />
        {!editor && <div className="story-text min-h-[50vh] px-6 py-4 text-on-surface-variant">Loading the editor…</div>}
      </div>
      <p className="type-body-small text-on-surface-variant" aria-live="polite">
        {words.toLocaleString("en-US")} words · {pageCountLabel(words)}. You can also paste text straight in.
      </p>
      {importNote && (
        <Notice tone={importNote.tone} role={importNote.tone === "error" ? "alert" : "status"}>
          {importNote.text}
          {importNote.warnings?.map((w) => (
            <span key={w} className="mt-1 block">
              {w}
            </span>
          ))}
        </Notice>
      )}
      <input type="hidden" name={name} value={html} />

      <Dialog
        open={pending !== null}
        onClose={() => setPending(null)}
        title="Replace the current text?"
        actions={
          <>
            <Button variant="text" onClick={() => setPending(null)}>
              Keep current text
            </Button>
            <Button
              onClick={() => {
                if (pending) replaceText(pending);
                setPending(null);
              }}
            >
              Replace
            </Button>
          </>
        }
      >
        <p>
          The imported file has {countWords(pending ?? "").toLocaleString("en-US")} words. Replacing changes the text in
          the editor only; nothing is saved until you click Save.
        </p>
      </Dialog>
    </div>
  );
}
