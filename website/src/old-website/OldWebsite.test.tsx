import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import OldWebsite from "./OldWebsite";

function at(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/old/*" element={<OldWebsite />} />
      </Routes>
    </MemoryRouter>,
  );
}

// jsdom has neither observer, and the old pages (kept as they were) use both.
class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", NoopObserver);
  vi.stubGlobal("ResizeObserver", NoopObserver);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("old website archive", () => {
  it("renders the old PIE home at /old inside its own scoped shell", () => {
    const { container } = at("/old");
    expect(container.querySelector(".old-site-shell")).toBeTruthy();
    expect(container.querySelector(".site-shell")).toBeNull();
  });

  it.each([
    ["/old/hire/site", /./],
    ["/old/hire/site/platform", /assessment engine/i],
    ["/old/hire/site/integrity", /cheating detection/i],
    ["/old/hire/site/access-layers", /Three layers/i],
    ["/old/hire/site/contact", /See the engine run/i],
  ])("renders the old Hire page at %s", (path, heading) => {
    at(path);
    expect(screen.getAllByRole("heading")[0].textContent).toMatch(heading);
  });

  it("links inside the old Hire site stay under /old", () => {
    const { container } = at("/old/hire/site/platform");
    const internal = [...container.querySelectorAll("a[href^='/']")].map((a) => a.getAttribute("href")!);
    expect(internal.length).toBeGreaterThan(3);
    expect(internal.filter((h) => !h.startsWith("/old/") && h !== "/login")).toEqual([]);
  });

  it("sends unknown /old paths back to /old", () => {
    const { container } = at("/old/nope");
    expect(container.querySelector(".old-site-shell")).toBeTruthy();
  });
});
