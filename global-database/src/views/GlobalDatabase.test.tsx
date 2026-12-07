import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const mocks = vi.hoisted(() => ({ getCandidates: vi.fn(), deleteCandidate: vi.fn() }));

vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return { ...actual, superAdminApi: { ...actual.superAdminApi, getCandidates: mocks.getCandidates, deleteCandidate: mocks.deleteCandidate } };
});

import GlobalDatabase from "./GlobalDatabase";

const item = { id: 7, name: "Meera Iyer", email: "meera@example.test", phone_number: "9000000000", current_company: "Acme", skills: "React", current_ctc: "", resume_file_path: "" };

describe("Super-admin Global Database", () => {
  beforeEach(() => {
    cleanup();
    mocks.getCandidates.mockReset();
    mocks.deleteCandidate.mockReset();
    mocks.getCandidates.mockResolvedValue({ items: [item], total: 1 });
  });

  it("shows a dash for a missing CTC and undoes a cancelled edit", async () => {
    render(<GlobalDatabase />);
    expect(await screen.findByText("Meera Iyer")).toBeTruthy();
    expect(screen.getByText("1 candidate on the platform")).toBeTruthy();
    expect(screen.queryByText("N/A")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "View Meera Iyer" }));
    fireEvent.click(await screen.findByRole("button", { name: /Edit/ }));
    fireEvent.change(screen.getByLabelText(/Current Company/), { target: { value: "Changed Co" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getAllByText("Acme").length).toBeGreaterThan(1);
    expect(screen.queryByText("Changed Co")).toBeNull();
  });

  it("lowers the total after a delete", async () => {
    mocks.deleteCandidate.mockResolvedValue({});
    render(<GlobalDatabase />);
    fireEvent.click(await screen.findByRole("button", { name: "Delete Meera Iyer" }));
    fireEvent.click(await screen.findByRole("button", { name: "Delete" }));
    await waitFor(() => expect(screen.getByText("0 candidates on the platform")).toBeTruthy());
  });
});
