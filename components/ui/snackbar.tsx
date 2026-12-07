"use client";

import { X } from "lucide-react";
import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

// Material 3 snackbar ("toast"): a short message at the bottom of the screen.
// Wrap the app in <SnackbarProvider> and call useSnackbar().show("Saved").
type Message = { id: number; text: string };
const SnackbarContext = createContext<((text: string) => void) | null>(null);

export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<Message | null>(null);
  const nextId = useRef(0);
  const show = useCallback((text: string) => setMessage({ id: nextId.current++, text }), []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 5000);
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
