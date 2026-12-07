import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { adminNavSections } from "../../store/navConfig";
import { GroupedSidebarNav } from "./GroupedSidebarNav";

function mount(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><GroupedSidebarNav sections={adminNavSections} /></MemoryRouter>);
}

describe("GroupedSidebarNav", () => {
  it("shows the Dashboard label and marks it as the current page", () => {
    mount("/admin");
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const current = within(nav).getByRole("button", { current: "page" });
    expect(current.textContent).toBe("Dashboard");
    expect(current.className).toContain("bg-primary/10");
    expect(current.className).toContain("before:bg-primary");
  });

  it("highlights exactly one item for a nested page", () => {
    mount("/admin/jobs");
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const current = within(nav).getAllByRole("button", { current: "page" });
    expect(current.map((b) => b.textContent)).toEqual(["Job Descriptions"]);
  });
});
