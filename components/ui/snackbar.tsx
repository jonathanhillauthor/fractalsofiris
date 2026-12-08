"use client";

import { X } from "lucide-react";
import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

// Material 3 snackbar ("toast"): a short message at the bottom of the screen.
// Wrap the app in <SnackbarProvider> and call useSnackbar()("Saved"), or with
// an action button: useSnackbar()("Marked as finished", { label: "Undo", onClick }).
export type SnackbarAction = { label: string; onClick: () => void };
type Message = { id: number; text: string; action?: SnackbarAction };
type Show = (text: string, action?: SnackbarAction) => void;
const SnackbarContext = createContext<Show | null>(null);

export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<Message | null>(null);
  const nextId = useRef(0);
  const show = useCallback<Show>((text, action) => setMessage({ id: nextId.current++, text, action }), []);

  useEffect(() => {
    if (!message) return;
    // Messages with a button stay a little longer, so there's time to press it.
    const timer = setTimeout(() => setMessage(null), message.action ? 8000 : 5000);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <SnackbarContext value={show}>
      {children}
      {/* Always in the page so screen readers announce new messages. */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
        {message && (
          <div
            key={message.id}
            className="pointer-events-auto flex min-h-12 w-full max-w-md items-center gap-2 rounded-xs bg-inverse-surface py-1 pr-1 pl-4 text-inverse-on-surface shadow-e3"
          >
            <p className="flex-1 py-2 type-body-medium">{message.text}</p>
            {message.action && (
              <button
                type="button"
                onClick={() => {
                  message.action?.onClick();
                  setMessage(null);
                }}
                className="state-layer inline-flex h-10 cursor-pointer items-center rounded-full px-3 type-label-large text-inverse-primary"
              >
                {message.action.label}
              </button>
            )}
            <button
              type="button"
              onClick={() => setMessage(null)}
              aria-label="Dismiss"
              className="state-layer inline-flex size-10 cursor-pointer items-center justify-center rounded-full"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </SnackbarContext>
  );
}

export function useSnackbar() {
  const show = use(SnackbarContext);
  if (!show) throw new Error("useSnackbar must be used inside <SnackbarProvider>");
  return show;
}
