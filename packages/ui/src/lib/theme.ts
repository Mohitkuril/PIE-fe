// The one place that switches the colour theme, shared by the shell and every remote.
// Keep THEME_STORAGE_KEY in sync with the inline script in root/index.html (it runs before first paint).
import type { Theme } from "../components/theme-context";

export const THEME_STORAGE_KEY = "vite-ui-theme";
export const PIEHIRE_DEFAULT_THEME = "dark" as const;
export const THEME_CHANGE_EVENT = "pie-theme-change";
export type ResolvedTheme = "light" | "dark";

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark" || value === "system";
}

export function readStoredTheme(fallback: Theme = "light"): Theme {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme !== "system") return theme;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Switch the page to `theme` right now, in the same frame as the click:
 * flips the `dark` class, tells the browser (color-scheme), and saves the choice.
 * While the new colours are applied the `theme-switching` class turns every CSS transition off, so
 * thousands of elements do not each animate their colours (that made the switch take seconds on big pages).
 */
export function applyTheme(theme: Theme, options: { persist?: boolean } = {}): ResolvedTheme {
  const root = document.documentElement;
  const resolved = resolveTheme(theme);
  root.classList.add("theme-switching");
  root.classList.remove("light", "dark");
  root.classList.add(resolved);
  root.style.colorScheme = resolved;
  if (options.persist !== false) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      /* storage can be blocked; the theme still applies for this visit */
    }
    window.dispatchEvent(new CustomEvent<Theme>(THEME_CHANGE_EVENT, { detail: theme }));
  }
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
  return resolved;
}
