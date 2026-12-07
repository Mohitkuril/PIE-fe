import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { InkPanel, MetricGrid, Page, PageHeader } from "./page";
import { PAGE_FRAME } from "./page-style";

describe("MetricGrid", () => {
  it("shows a dash for missing values and makes clickable metrics buttons", () => {
    const open = vi.fn();
    render(
      <InkPanel eyebrow="Workspace pulse" title="3 open roles" labelledBy="t">
        <MetricGrid tone="ink" items={[{ label: "Jobs", value: 4, onClick: open }, { label: "Avg score", value: null }]} />
      </InkPanel>,
    );
    expect(screen.getByRole("region", { name: "3 open roles" })).toBeTruthy();
    expect(screen.getByText("—")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /jobs/i }));
    expect(open).toHaveBeenCalled();
  });

  it("hides the values while loading", () => {
    render(<MetricGrid loading items={[{ label: "Active users", value: 7 }]} />);
    expect(screen.queryByText("7")).toBeNull();
    expect(screen.getByText("Active users")).toBeTruthy();
  });
});

describe("page frame", () => {
  it("has no width cap, so the header row and the content below end at the same edge", () => {
    const { container } = render(<Page><PageHeader title="Jobs" actions={<button type="button">Add</button>} /></Page>);
    const frame = container.firstElementChild as HTMLElement;
    expect(frame.className).toContain("w-full");
    expect(frame.className).not.toMatch(/max-w-/);
    expect(PAGE_FRAME).not.toMatch(/max-w-/);
  });

  it("puts the title and the primary action in one row", () => {
    render(<PageHeader title="Jobs" description="Open roles" actions={<button type="button">Add job</button>} />);
    const row = screen.getByRole("heading", { name: "Jobs" }).closest("div")!.parentElement as HTMLElement;
    expect(row.className).toContain("sm:flex-row");
    expect(row.className).toContain("sm:justify-between");
    expect(row.contains(screen.getByRole("button", { name: "Add job" }))).toBe(true);
  });
});
