import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mocks = vi.hoisted(() => ({ invite: vi.fn() }));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock("@pie/api-client", () => ({
  adminApi: { inviteUser: mocks.invite },
}));

import InvitationsPage from "./Invitations";

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <InvitationsPage />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.invite.mockResolvedValue({});
});

describe("Invitations form", () => {
  it("shows an inline error and does not send when email is missing", () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: /send invite/i }));
    expect(screen.getByText("Email is required")).toBeTruthy();
    expect(mocks.invite).not.toHaveBeenCalled();
  });

  it("shows a format error for a malformed email", () => {
    mount();
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: "not-an-email" } });
    fireEvent.click(screen.getByRole("button", { name: /send invite/i }));
    expect(screen.getByText(/valid email/i)).toBeTruthy();
    expect(mocks.invite).not.toHaveBeenCalled();
  });

  it("sends a valid invitation", async () => {
    mount();
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: "asha@company.com" } });
    fireEvent.click(screen.getByRole("button", { name: /send invite/i }));
    await waitFor(() => expect(mocks.invite).toHaveBeenCalledWith({ email: "asha@company.com", role: "VIEWER" }));
  });

  it("sends the picked role and lists the invite under Sent this session", async () => {
    mount();
    fireEvent.click(screen.getByRole("radio", { name: /analyzer/i }));
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: "ravi@company.com" } });
    fireEvent.click(screen.getByRole("button", { name: /send invite/i }));
    await waitFor(() => expect(mocks.invite).toHaveBeenCalledWith({ email: "ravi@company.com", role: "ANALYZER" }));
    expect(await screen.findByText("ravi@company.com")).toBeTruthy();
    expect(screen.queryByText("Nothing sent yet.")).toBeNull();
  });
});
