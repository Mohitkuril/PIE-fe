import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mocks = vi.hoisted(() => ({ getDashboard: vi.fn() }));

vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return { ...actual, superAdminApi: { ...actual.superAdminApi, getDashboard: mocks.getDashboard } };
});
vi.mock("@pie/auth", () => ({ useAuth: () => ({ user: { name: "Root" } }) }));

import SuperAdminDashboard from "./Dashboard";

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter><SuperAdminDashboard /></MemoryRouter></QueryClientProvider>);
}

describe("Super-admin overview", () => {
  beforeEach(() => {
    cleanup();
    mocks.getDashboard.mockReset();
  });

  it("shows real totals and utilisation", async () => {
    mocks.getDashboard.mockResolvedValue({ data: {
      total_admins: 4, total_users_count: 10, total_cv_analyzed: 30,
      total_credits_added: 200, total_credits_used: 50, active_support_queries: 0,
    } });
    mount();
    expect(await screen.findByText("4 companies · 10 team users")).toBeTruthy();
    expect(screen.getByText("25%")).toBeTruthy();
    expect(screen.getByText("150")).toBeTruthy();
    expect(screen.getByText("2.5")).toBeTruthy();
  });

  it("shows a dash, not zero, when the API leaves a number out", async () => {
    mocks.getDashboard.mockResolvedValue({ data: {} });
    mount();
    expect(await screen.findByText("— companies · — team users")).toBeTruthy();
    expect(screen.queryByText("0")).toBeNull();
  });
});
