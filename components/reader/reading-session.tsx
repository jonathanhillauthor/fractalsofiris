"use client";

import { Bookmark, BookmarkCheck, BookmarkX, CornerDownRight, EllipsisVertical } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { answerMovePromptAction, removeBookmarkAction, setBookmarkAction } from "@/app/stories/actions";
import { Button, IconButton } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Menu, MenuItemButton } from "@/components/ui/menu";
import { useSnackbar } from "@/components/ui/snackbar";
import { AUTO_SAVE_INTERVAL_MS, RESUME_BANNER_MS } from "@/lib/reading/config";
import { isGoodDistancePast, positionAt, type BlockInfo } from "@/lib/reading/position";
import type { ReaderState } from "@/lib/reading/reader-state";

// Everything that happens while a signed-in reader reads a story (decision 0021):
//   * keeps track of the current block: the first one whose top is at or
//     below the bottom of the reading toolbar;
//   * the bookmark button (set / move / remove) and the bookmark ribbon in the text;
//   * saves the automatic position every ~10 s while scrolling, and when the
//     tab is hidden or closed (sendBeacon) or they leave the page;
//   * jumps to the bookmark (or the automatic position) when the story opens,
//     with a "Resumed…" banner and "Start from the beginning";
//   * asks "Move your bookmark to where you left off?" when leaving inside the
//     site a good distance past the bookmark, or on the next open if they
//     closed the tab instead.
// The story text itself is server-rendered and passed in as children.

const ENDPOINT = "/api/reading-progress";
const TEXT_ID = "story-text";

// Lucide's "bookmark" icon, as markup: the ribbon is added straight into the
// story text, which React doesn't manage.
const RIBBON_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"/></svg>';
const RIBBON_CLASSES =
  "bookmark-ribbon mr-1.5 inline-flex align-[-0.2em] text-world-ink md:absolute md:top-[0.35em] md:right-full md:mr-4";

type SessionContext = {
  storyId: string;
  finished: boolean;
  /** Called by the Finish reading button: clears the bookmark and stops saving positions. */
  setFinished: (finished: boolean, restoredManual?: number | null) => void;
  /** Block of the manual bookmark, or null. */
  manualIndex: number | null;
};
const ReadingSessionContext = createContext<SessionContext | null>(null);

/** For the Finish reading section; null outside a reading session (signed out, preview). */
export function useReadingSession() {
  return use(ReadingSessionContext);
}

function post(body: object, mode: "fetch" | "beacon") {
  const json = JSON.stringify(body);
  if (mode === "beacon" && typeof navigator.sendBeacon === "function") {
    if (navigator.sendBeacon(ENDPOINT, new Blob([json], { type: "application/json" }))) return;
  }
  fetch(ENDPOINT, {
    method: "POST",
    body: json,
    headers: { "content-type": "application/json" },
    keepalive: true,
  }).catch(() => {});
}

// When the last Back/Forward happened. Next.js keeps pages you've left alive in
// the background; coming back with Back should leave you where you were, but
// coming back by clicking a card or link is a new visit and should jump to
// the bookmark again.
let lastHistoryNavigation = 0;
if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    lastHistoryNavigation = Date.now();
  });
}
const cameBackWithHistory = () => Date.now() - lastHistoryNavigation < 2000;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ReadingSession({
  state,
  blocks,
  title,
  saveButton,
  children,
}: {
  state: ReaderState;
  blocks: BlockInfo[];
  title: string;
  saveButton?: ReactNode;
  children: ReactNode;
}) {
  const { storyId } = state;
  const router = useRouter();
  const show = useSnackbar();
  const toolbarRef = useRef<HTMLDivElement>(null);

  const [manualIndex, setManualIndex] = useState(state.manualIndex);
  const [finished, setFinishedState] = useState(state.finished);
  const [banner, setBanner] = useState<"manual" | "auto" | null>(null);
  const [askOnOpen, setAskOnOpen] = useState(false);
  const [leaveHref, setLeaveHref] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Values the event listeners read without re-subscribing.
  const live = useRef({
    manualIndex: state.manualIndex,
    finishedThisVisit: false,
    asked: false,
    userScrolled: false,
    settled: false,
    dirty: false,
    lastSaved: { index: state.autoIndex ?? -1, pending: false },
    /** The current block as of the last scroll (used when the text is already gone). */
    lastKnown: 0,
    /** The opening jump (or question) has happened; coming back with Back doesn't repeat it. */
    opened: false,
  });
  useEffect(() => {
    live.current.manualIndex = manualIndex;
  }, [manualIndex]);

  const elements = useCallback(
    () => Array.from(document.getElementById(TEXT_ID)?.querySelectorAll<HTMLElement>(":scope > [data-block]") ?? []),
    [],
  );

  // The first block whose top is at or below the bottom of the toolbar.
  const currentBlock = useCallback(() => {
    const list = elements();
    if (list.length === 0) return 0;
    const top = (toolbarRef.current?.getBoundingClientRect().bottom ?? 64) - 1;
    let lo = 0;
    let hi = list.length - 1;
    let found = list.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (list[mid].getBoundingClientRect().top >= top) {
        found = mid;
        hi = mid - 1;
      } else lo = mid + 1;
    }
    // A scene break isn't a place to bookmark; use the paragraph after it.
    if (list[found]?.tagName === "HR" && found + 1 < list.length) found++;
    return found;
  }, [elements]);

  const scrollToBlock = useCallback(
    (index: number) => {
      const el = elements()[index];
      const toolbar = toolbarRef.current;
      if (!el) return;
      const stickyTop = toolbar ? parseFloat(getComputedStyle(toolbar).top) || 64 : 64;
      const offset = stickyTop + (toolbar?.offsetHeight ?? 0) + 8;
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - offset,
        behavior: prefersReducedMotion() ? "instant" : "smooth",
      });
    },
    [elements],
  );

  // ----- Saving the automatic position --------------------------------------

  const saveAuto = useCallback(
    (mode: "fetch" | "beacon", leaving: boolean, remembered = false) => {
      const l = live.current;
      if (l.finishedThisVisit || !l.userScrolled) return;
      // When the page is being replaced by another one, its layout can't be
      // trusted any more: use the block remembered at the last scroll.
      const index = remembered ? l.lastKnown : currentBlock();
      const pending =
        leaving && !l.asked && l.manualIndex !== null && isGoodDistancePast(l.manualIndex, index, blocks);
      if (index === l.lastSaved.index && pending === l.lastSaved.pending) return;
      l.lastSaved = { index, pending };
      post({ storyId, kind: "auto", position: positionAt(index, blocks), promptPending: pending }, mode);
    },
    [blocks, currentBlock, storyId],
  );

  useEffect(() => {
    post({ storyId, kind: "open" }, "fetch");
    const l = live.current;
    let frame = 0;
    const onScroll = () => {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          // Next.js keeps a page you've left hidden in the background (for a
          // quick Back); scrolling the next page mustn't count as reading this one.
          const text = document.getElementById(TEXT_ID);
          if (text && text.getClientRects().length > 0) l.lastKnown = currentBlock();
        });
      }
      if (!l.settled) return;
      l.userScrolled = true;
      l.dirty = true;
      setBanner(null);
    };
    const timer = setInterval(() => {
      if (!l.dirty) return;
      l.dirty = false;
      saveAuto("fetch", false);
    }, AUTO_SAVE_INTERVAL_MS);
    const onHidden = () => {
      if (document.visibilityState === "hidden") saveAuto("beacon", true);
    };
    const onPageHide = () => saveAuto("beacon", true);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onHidden);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onHidden);
      window.removeEventListener("pagehide", onPageHide);
      clearInterval(timer);
      if (frame) cancelAnimationFrame(frame);
      // Leaving the page inside the site (including the back button).
      saveAuto("fetch", true, true);
    };
  }, [currentBlock, saveAuto, storyId]);

  // ----- Opening: jump to the bookmark --------------------------------------

  // Returns a function that cancels the jump if it hasn't happened yet.
  const jumpTo = useCallback(
    (index: number, kind: "manual" | "auto") => {
      const l = live.current;
      let cancelled = false;
      l.settled = false;
      const settle = () => {
        l.settled = true;
      };
      (document.fonts?.ready ?? Promise.resolve()).then(() => {
        if (cancelled) return;
        l.opened = true;
        scrollToBlock(index);
        setBanner(kind);
        // Our own scrolling isn't the reader scrolling.
        if ("onscrollend" in window && !prefersReducedMotion()) {
          window.addEventListener("scrollend", settle, { once: true });
          setTimeout(settle, 2500);
        } else setTimeout(settle, 150);
      });
      return () => {
        cancelled = true;
      };
    },
    [scrollToBlock],
  );

  useEffect(() => {
    const l = live.current;
    if (l.opened) {
      // Coming back with Back/Forward to a page Next.js kept in the background:
      // stay where they were.
      if (cameBackWithHistory()) return;
      // Coming back by a card or link with this old visit still showing: get
      // the latest bookmark from the server. The new render remounts this
      // component (it's keyed on visitId), which jumps to the bookmark.
      router.refresh();
      return;
    }
    // A link to a place in the page (#…) wins over the bookmark.
    if (window.location.hash) {
      l.opened = true;
      l.settled = true;
      return;
    }
    if (state.askOnOpen) {
      l.opened = true;
      // Wait for the answer before jumping. (A state change from this
      // one-time effect: it only runs when the page first opens.)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAskOnOpen(true);
      return;
    }
    if (state.target) return jumpTo(state.target.index, state.target.kind);
    l.opened = true;
    l.settled = true;
    // Only when the page first opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!banner) return;
    const timer = setTimeout(() => setBanner(null), RESUME_BANNER_MS);
    return () => clearTimeout(timer);
  }, [banner]);

  async function answerOpenPrompt(move: boolean) {
    setAskOnOpen(false);
    live.current.asked = true;
    const auto = state.autoIndex;
    const manual = state.manualIndex;
    if (move && auto !== null) {
      setManualIndex(auto);
      jumpTo(auto, "manual");
      const result = await answerMovePromptAction(storyId, true, positionAt(auto, blocks));
      show(result.ok ? "Bookmark moved" : result.error);
    } else {
      if (manual !== null) jumpTo(manual, "manual");
      else live.current.settled = true;
      await answerMovePromptAction(storyId, false);
    }
  }

  // ----- Leaving inside the site --------------------------------------------

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const l = live.current;
      if (l.asked || l.finishedThisVisit || l.manualIndex === null) return;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // A link to somewhere on this same page isn't leaving.
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      if (!isGoodDistancePast(l.manualIndex, currentBlock(), blocks)) return;
      // Stop the navigation (before Next.js's own link handling sees the click) and ask.
      e.preventDefault();
      e.stopPropagation();
      l.asked = true;
      setLeaveHref(url.pathname + url.search + url.hash);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [blocks, currentBlock]);

  async function leave(move: boolean) {
    const href = leaveHref;
    if (!href) return;
    if (move) {
      setBusy(true);
      const index = currentBlock();
      const result = await setBookmarkAction(storyId, positionAt(index, blocks));
      setBusy(false);
      if (!result.ok) {
        show(result.error);
        return;
      }
      setManualIndex(index);
      show("Bookmark moved");
    }
    setLeaveHref(null);
    router.push(href);
  }

  // ----- The bookmark button and ribbon -------------------------------------

  async function bookmarkHere() {
    const index = currentBlock();
    const previous = manualIndex;
    setManualIndex(index);
    const result = await setBookmarkAction(storyId, positionAt(index, blocks));
    if (!result.ok) {
      setManualIndex(previous);
      show(result.error);
      return;
    }
    // A new bookmark here answers any "move it?" question for this visit.
    live.current.asked = true;
    show(previous === null ? "Bookmark saved" : "Bookmark moved");
  }

  async function removeBookmark() {
    const previous = manualIndex;
    if (previous === null) return;
    setManualIndex(null);
    const result = await removeBookmarkAction(storyId);
    if (!result.ok) {
      setManualIndex(previous);
      show(result.error);
      return;
    }
    show("Bookmark removed", {
      label: "Undo",
      onClick: async () => {
        setManualIndex(previous);
        const undo = await setBookmarkAction(storyId, positionAt(previous, blocks));
        if (!undo.ok) {
          setManualIndex(null);
          show(undo.error);
        }
      },
    });
  }

  // The ribbon beside the bookmarked block (in the margin on wide screens,
  // at the start of the block on narrow ones).
  useEffect(() => {
    if (manualIndex === null) return;
    const list = elements();
    let el = list[manualIndex];
    if (el?.tagName === "HR") el = list[manualIndex + 1];
    if (!el) return;
    const ribbon = document.createElement("span");
    ribbon.className = RIBBON_CLASSES;
    ribbon.setAttribute("role", "img");
    ribbon.setAttribute("aria-label", "Your bookmark");
    ribbon.innerHTML = RIBBON_SVG;
    el.prepend(ribbon);
    return () => ribbon.remove();
  }, [manualIndex, elements]);

  const setFinished = useCallback((value: boolean, restoredManual?: number | null) => {
    live.current.finishedThisVisit = value;
    setFinishedState(value);
    if (value) {
      setManualIndex(null);
      live.current.lastSaved = { index: -1, pending: false };
    } else if (restoredManual !== undefined) setManualIndex(restoredManual);
  }, []);

  const hasBookmark = manualIndex !== null;

  return (
    <ReadingSessionContext value={{ storyId, finished, setFinished, manualIndex }}>
      <div
        ref={toolbarRef}
        className="sticky top-16 z-20 mt-6 flex h-14 items-center gap-2 border-b border-outline-variant bg-surface/95 px-1 backdrop-blur-sm"
      >
        <div
          className="flex min-w-0 flex-1 items-center gap-2 max-sm:flex-col max-sm:items-start max-sm:gap-0"
          role="status"
        >
          {banner ? (
            <>
              <span className="truncate type-label-large text-on-surface max-sm:type-label-medium">
                {banner === "manual" ? "Resumed from your bookmark" : "Resumed where you left off"}
              </span>
              <Button
                variant="text"
                className="max-sm:-ml-1 max-sm:h-7 max-sm:px-1"
                onClick={() => {
                  setBanner(null);
                  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "instant" : "smooth" });
                }}
              >
                Start from the beginning
              </Button>
            </>
          ) : (
            <span className="truncate type-title-small text-on-surface-variant">{title}</span>
          )}
        </div>
        {saveButton}
        <IconButton
          label={hasBookmark ? "Move bookmark here" : "Bookmark this place"}
          onClick={bookmarkHere}
          className={hasBookmark ? "text-world-ink" : undefined}
        >
          {hasBookmark ? <BookmarkCheck size={22} aria-hidden="true" /> : <Bookmark size={22} aria-hidden="true" />}
        </IconButton>
        {hasBookmark && (
          <Menu
            label="Bookmark options"
            trigger={<EllipsisVertical size={20} aria-hidden="true" className="text-on-surface-variant" />}
            triggerClassName="size-10"
          >
            <MenuItemButton icon={<CornerDownRight size={20} />} onClick={() => scrollToBlock(manualIndex)}>
              Go to bookmark
            </MenuItemButton>
            <MenuItemButton icon={<BookmarkX size={20} />} onClick={removeBookmark}>
              Remove bookmark
            </MenuItemButton>
          </Menu>
        )}
      </div>

      {children}

      <Dialog
        open={askOnOpen}
        onClose={() => {
          if (askOnOpen) answerOpenPrompt(false);
        }}
        icon={<Bookmark size={24} />}
        title="Move your bookmark?"
        actions={
          <>
            <Button variant="text" onClick={() => answerOpenPrompt(false)}>
              Keep old bookmark
            </Button>
            <Button variant="text" onClick={() => answerOpenPrompt(true)}>
              Move bookmark
            </Button>
          </>
        }
      >
        Last time you read further than your bookmark. Move your bookmark to where you left off?
      </Dialog>

      <Dialog
        open={leaveHref !== null}
        onClose={() => setLeaveHref(null)}
        icon={<Bookmark size={24} />}
        title="Move your bookmark to where you left off?"
        actions={
          <>
            <Button variant="text" onClick={() => setLeaveHref(null)}>
              Cancel
            </Button>
            <Button variant="text" onClick={() => leave(false)} disabled={busy}>
              Keep old bookmark
            </Button>
            <Button variant="text" onClick={() => leave(true)} disabled={busy}>
              Move bookmark
            </Button>
          </>
        }
      >
        You&apos;ve read well past your bookmark. Cancel to stay on this page.
      </Dialog>
    </ReadingSessionContext>
  );
}
