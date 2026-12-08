"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "@/lib/theme/theme-script";
import { IconButton } from "./button";

// Light / dark / follow-the-system switch. The choice is saved in localStorage;
// the inline script in app/layout.tsx applies it before the page paints.
type Choice = "system" | "light" | "dark";
const ORDER: Choice[] = ["system", "light", "dark"];
const LABELS: Record<Choice, string> = { system: "System theme", light: "Light theme", dark: "Dark theme" };

const listeners = new Set<() => void>();
function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}
function readChoice(): Choice {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

const systemQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

function apply(choice: Choice) {
  const dark = choice === "dark" || (choice === "system" && systemQuery().matches);
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
}

export function ThemeToggle() {
  const choice = useSyncExternalStore(subscribe, readChoice, () => "system" as Choice);

  // While following the system, react when the system setting changes.
  useEffect(() => {
    if (choice !== "system") return;
    const query = systemQuery();
    const onChange = () => apply("system");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [choice]);

  function cycle() {
    const next = ORDER[(ORDER.indexOf(choice) + 1) % ORDER.length];
    try {
      if (next === "system") localStorage.removeItem(THEME_STORAGE_KEY);
      else localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage blocked (private mode): the change still applies to this page.
    }
    apply(next);
    listeners.forEach((l) => l());
  }

  const Icon = choice === "light" ? Sun : choice === "dark" ? Moon : Monitor;
  const next = ORDER[(ORDER.indexOf(choice) + 1) % ORDER.length];
  return (
    <IconButton label={`${LABELS[choice]} (switch to ${LABELS[next].toLowerCase()})`} onClick={cycle}>
      <Icon size={22} aria-hidden="true" />
    </IconButton>
  );
}
