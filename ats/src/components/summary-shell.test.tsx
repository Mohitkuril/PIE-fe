import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AtsSearch } from "./summary-shell";

afterEach(cleanup);

function mount(onTab = vi.fn()) {
  render(
    <MemoryRouter>
      <AtsSearch
        candidates={[{ id: "c1", full_name: "Asha Rao" } as never]}
        roles={[{ id: "r1", title: "Java Developer" } as never]}
        clients={[{ id: "k1", name: "Acme Tools" }]}
        onTab={onTab}
      />
    </MemoryRouter>,
  );
  return onTab;
}

describe("AtsSearch", () => {
  it("shows matching candidates, jobs and clients from the loaded lists", () => {
    mount();
    const box = screen.getByRole("searchbox", { name: "Search candidates, jobs, clients" });
    fireEvent.change(box, { target: { value: "a" } });
    expect(screen.getByRole("link", { name: "Asha Rao" }).getAttribute("href")).toBe("/hire/ats/candidates/c1");
    expect(screen.getByRole("button", { name: "Java Developer" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Acme Tools" })).toBeTruthy();
  });

  it("opens the matching tab and clears the search", () => {
    const onTab = mount();
    const box = screen.getByRole("searchbox", { name: "Search candidates, jobs, clients" });
    fireEvent.change(box, { target: { value: "java" } });
    fireEvent.click(screen.getByRole("button", { name: "Java Developer" }));
    expect(onTab).toHaveBeenCalledWith("roles");
    expect(screen.queryByTestId("ats-search-results")).toBeNull();
  });

  it("says so when nothing matches, and has no help popover", () => {
    mount();
    fireEvent.change(screen.getByRole("searchbox", { name: "Search candidates, jobs, clients" }), { target: { value: "zzz" } });
    expect(screen.getByText("No matches in the loaded candidates, jobs or clients.")).toBeTruthy();
    expect(screen.queryByText("Need help?")).toBeNull();
  });

  it("focuses the search with Ctrl+K", () => {
    mount();
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(document.activeElement).toBe(screen.getByRole("searchbox", { name: "Search candidates, jobs, clients" }));
  });
});
