import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "./ThemeProvider";
import { ThemeToggle } from "./ThemeToggle";
import { applyTheme, THEME_STORAGE_KEY } from "../lib/theme";

const root = document.documentElement;

beforeEach(() => {
  localStorage.clear();
  root.className = "";
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("ThemeProvider and ThemeToggle", () => {
  it("applies the saved theme as soon as it mounts", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    expect(root.classList.contains("dark")).toBe(true);
    expect(screen.getByRole("button", { name: "Switch to light theme" })).toBeTruthy();
  });

  it("starts light when nothing is saved", () => {
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    expect(root.classList.contains("dark")).toBe(false);
    expect(screen.getByRole("button", { name: "Switch to dark theme" })).toBeTruthy();
  });

  it("switches in the same click, saves it, and survives a remount (refresh)", () => {
    const first = render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Switch to dark theme" }));
    expect(root.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    first.unmount();
    root.className = "";
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    expect(root.classList.contains("dark")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Switch to light theme" }));
    expect(root.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("follows a change made outside React (another remote or tab)", () => {
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    act(() => { applyTheme("dark"); });
    expect(screen.getByRole("button", { name: "Switch to light theme" })).toBeTruthy();
    act(() => { window.dispatchEvent(new StorageEvent("storage", { key: THEME_STORAGE_KEY, newValue: "light" })); });
    expect(screen.getByRole("button", { name: "Switch to dark theme" })).toBeTruthy();
  });
});
