import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { HireWriteAccess, WriteOnly } from "./write-guard";
import { isWriteControlLabel } from "../utils/write-guard-labels";
import { Button } from "@pie/ui";

const mocks = vi.hoisted(() => ({
  user: { id: 1, email: "v@example.com", name: "Vee", role: "user", originalRole: "VIEWER", permissions: { can_write: false } } as Record<string, unknown> | null,
}));

vi.mock("@pie/auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/auth")>();
  return {
    ...actual,
    useAuth: () => ({ user: mocks.user, isAuthenticated: !!mocks.user, isLoading: false }),
  };
});

afterEach(() => cleanup());

describe("isWriteControlLabel", () => {
  it("treats create / save / delete captions as writes and leaves filters and navigation alone", () => {
    for (const label of ["Add candidate", "Create & send an interview", "Save changes", "Upload CVs", "Delete job", "Screen saved CV", "Move to Interview"]) {
      expect(isWriteControlLabel(label), label).toBe(true);
    }
    for (const label of ["Clear filters", "Go to Jobs", "Cancel", "Back", "View report", "Download report", "Copy link", "Next"]) {
      expect(isWriteControlLabel(label), label).toBe(false);
    }
  });
});

describe("HireWriteAccess", () => {
  beforeEach(() => {
    mocks.user = { id: 1, email: "v@example.com", name: "Vee", role: "user", originalRole: "VIEWER", permissions: { can_write: false } };
  });

  it("shows a banner and hides write buttons for a view-only user, leaving read actions", async () => {
    render(
      <HireWriteAccess>
        <button>Add candidate</button>
        <button>Clear filters</button>
        <Button compact write>Save client profile</Button>
        <button>View report</button>
      </HireWriteAccess>,
    );
    expect(screen.getByTestId("hire-view-only-banner")).toBeTruthy();
    await vi.waitFor(() => {
      expect(screen.getByText("Add candidate").closest("button")?.hidden).toBe(true);
      expect(screen.getByText("Save client profile").closest("button")?.hidden).toBe(true);
    });
    expect(screen.getByText("Clear filters").closest("button")?.hidden).toBeFalsy();
    expect(screen.getByText("View report").closest("button")?.hidden).toBeFalsy();
  });

  it("keeps write buttons when /me says the user can write", () => {
    mocks.user = { id: 2, email: "a@example.com", name: "Ana", role: "user", originalRole: "ANALYZER", permissions: { can_write: true } };
    render(
      <HireWriteAccess>
        <button>Add candidate</button>
      </HireWriteAccess>,
    );
    expect(screen.queryByTestId("hire-view-only-banner")).toBeNull();
    expect(screen.getByText("Add candidate").closest("button")?.hidden).toBeFalsy();
  });

  it("WriteOnly omits its children for a viewer", () => {
    const { rerender } = render(<WriteOnly><span>New job form</span></WriteOnly>);
    expect(screen.queryByText("New job form")).toBeNull();
    mocks.user = { id: 2, email: "a@example.com", name: "A", role: "admin", originalRole: "ADMIN", permissions: { can_write: true } };
    rerender(<WriteOnly><span>New job form</span></WriteOnly>);
    expect(screen.getByText("New job form")).toBeTruthy();
  });
});
