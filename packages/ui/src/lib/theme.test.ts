import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { applyTheme, readStoredTheme, resolveTheme, THEME_CHANGE_EVENT, THEME_STORAGE_KEY } from "./theme";

const root = document.documentElement;

beforeEach(() => {
  localStorage.clear();
  root.className = "";
  root.style.colorScheme = "";
});
afterEach(() => localStorage.clear());

describe("readStoredTheme", () => {
  it("returns the saved theme, and the fallback when nothing valid is saved", () => {
    expect(readStoredTheme("light")).toBe("light");
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    expect(readStoredTheme("light")).toBe("dark");
    localStorage.setItem(THEME_STORAGE_KEY, "purple");
    expect(readStoredTheme("light")).toBe("light");
  });
});

describe("resolveTheme", () => {
  it("keeps light and dark and follows the system for system", () => {
    expect(resolveTheme("dark")).toBe("dark");
    expect(resolveTheme("light")).toBe("light");
    expect(["light", "dark"]).toContain(resolveTheme("system"));
  });
});

describe("applyTheme", () => {
  it("sets the class and color-scheme, and saves under the shared key", () => {
    expect(applyTheme("dark")).toBe("dark");
    expect(root.classList.contains("dark")).toBe(true);
    expect(root.classList.contains("light")).toBe(false);
    expect(root.style.colorScheme).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    applyTheme("light");
    expect(root.classList.contains("light")).toBe(true);
    expect(root.classList.contains("dark")).toBe(false);
    expect(root.style.colorScheme).toBe("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("does not save when persist is false", () => {
    applyTheme("dark", { persist: false });
    expect(root.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it("turns transitions off while switching and back on after two frames", async () => {
    applyTheme("dark");
    expect(root.classList.contains("theme-switching")).toBe(true);
    await new Promise((r) => setTimeout(r, 100));
    expect(root.classList.contains("theme-switching")).toBe(false);
  });

  it("tells the rest of the page which theme was chosen", () => {
    let heard: string | null = null;
    const listener = (e: Event) => { heard = (e as CustomEvent<string>).detail; };
    window.addEventListener(THEME_CHANGE_EVENT, listener);
    applyTheme("dark");
    window.removeEventListener(THEME_CHANGE_EVENT, listener);
    expect(heard).toBe("dark");
  });
});
