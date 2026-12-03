// Dark by default; the nav button switches to light and remembers it. index.html applies the
// saved choice before the page paints, so there's no flash of the wrong theme.
import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";
const KEY = "s-theme";
const subs = new Set<() => void>();

export const getTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

export function setTheme(t: Theme) {
  const root = document.documentElement;
  // transitions off while the scheme flips, so every colour changes at once instead of each
  // fading on its own timing (stripes.css .theme-switching); back on after the next frame
  root.classList.add("theme-switching");
  if (t === "light") root.dataset.theme = "light";
  else delete root.dataset.theme;
  getComputedStyle(root).color; // apply the new colours now, while transitions are off
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
  try {
    localStorage.setItem(KEY, t);
  } catch {
    // private mode: it lasts until the tab closes
  }
  subs.forEach((f) => f());
}

export function onTheme(f: () => void) {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
}

export const useTheme = () => useSyncExternalStore(onTheme, getTheme, () => "dark" as Theme);
