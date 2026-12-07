import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({ login: vi.fn(), workspace: vi.fn(), submit: vi.fn() }));
vi.mock("@pie/api-client", () => ({ fnClientLogin: mocks.login, fnClientWorkspace: mocks.workspace, fnClientSubmit: mocks.submit }));

import ClientAccess from "./ClientAccess";

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><MemoryRouter><ClientAccess /></MemoryRouter></QueryClientProvider>);
}

beforeEach(() => { cleanup(); vi.clearAllMocks(); sessionStorage.clear(); });

describe("Client access", () => {
  it("signs in with email and code, then shows the read-only pipeline and submissions", async () => {
    mocks.login.mockResolvedValue({ token: "ct" });
    mocks.workspace.mockResolvedValue({
      roles: [{ id: "r1", title: "Java Developer", status: "open" }],
      applications: [{ id: "a1", role_id: "r1", stage: "interview", ats_candidates: { full_name: "Asha Rao" }, ats_resume_bank: { score: 81 }, reports: null }],
      submissions: [{ id: "s1", full_name: "Kiran", application_id: null }],
    });
    mount();
    fireEvent.change(screen.getByLabelText(/Client email/), { target: { value: "c@acme.com" } });
    fireEvent.change(screen.getByLabelText(/Private access code/), { target: { value: "1234" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in to client workspace" }));
    expect(await screen.findByText("Asha Rao")).toBeTruthy();
    expect(screen.getByText("81")).toBeTruthy();
    expect(screen.getByText("Pending review")).toBeTruthy();
    expect(sessionStorage.getItem("pie_client_session")).toBe("ct");
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(screen.getByRole("button", { name: "Sign in to client workspace" })).toBeTruthy();
  });
});
