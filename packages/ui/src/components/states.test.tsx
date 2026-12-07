import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { EmptyState, ErrorState, TableSkeleton } from "./states";
import { StatCard } from "./page";

describe("shared page states", () => {
  it("ErrorState shows the reason and retries", () => {
    const retry = vi.fn();
    render(<ErrorState title="Failed to load jobs" error={new Error("Network Error")} onRetry={retry} />);
    expect(screen.getByRole("alert").textContent).toContain("Network Error");
    fireEvent.click(screen.getByRole("button", { name: /retry/i }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("EmptyState renders its title, description and action", () => {
    render(<EmptyState title="No roles found" description="Create one" action={<button type="button">Create</button>} />);
    expect(screen.getByText("No roles found")).toBeTruthy();
    expect(screen.getByText("Create one")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Create" })).toBeTruthy();
  });

  it("TableSkeleton announces loading", () => {
    render(<TableSkeleton rows={2} columns={3} />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();
  });

  it("StatCard shows a dash for missing values", () => {
    render(<StatCard label="Avg. Hiring Score" value={null} />);
    expect(screen.getByText("—")).toBeTruthy();
  });
});
