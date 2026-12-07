import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mocks = vi.hoisted(() => ({ dashboard: vi.fn() }));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock("@pie/auth", () => ({ useAuth: () => ({ user: { role: "admin" } }) }));
vi.mock("@pie/api-client", () => ({
  adminApi: {
    getTeamDashboard: mocks.dashboard,
    updateUser: vi.fn(), createUser: vi.fn(), activateUser: vi.fn(), deactivateUser: vi.fn(), deleteUser: vi.fn(),
  },
}));
vi.mock("recharts", async (importOriginal) => ({ ...(await importOriginal<object>()), ResponsiveContainer: () => null }));

import TeamManagementPage from "./TeamManagement";

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><TeamManagementPage /></QueryClientProvider>);
}

const users = [
  { id: 1, name: "Ravi Kumar", email: "ravi@co.in", role: "VIEWER", allocated_credits: 3, is_active: true },
  { id: 2, name: "Asha Rao", email: "asha@co.in", role: "ADMIN", allocated_credits: 40, is_active: false },
];

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.dashboard.mockResolvedValue({ data: { summary: { total_users: 2, active_users: 1 }, users, credit_usage: [] } });
});

describe("Team Management", () => {
  it("searches and sorts people in the table", async () => {
    mount();
    await screen.findByText("Ravi Kumar");
    const rows = () => within(screen.getByRole("table")).getAllByRole("row").slice(1).map((r) => r.textContent ?? "");

    fireEvent.click(screen.getByRole("button", { name: /^user/i }));
    expect(rows()[0]).toContain("Asha Rao");

    fireEvent.change(screen.getByRole("searchbox", { name: "Search people" }), { target: { value: "ravi" } });
    expect(rows()).toHaveLength(1);
    expect(rows()[0]).toContain("Ravi Kumar");

    fireEvent.change(screen.getByRole("searchbox", { name: "Search people" }), { target: { value: "nobody" } });
    expect(screen.getByText("No one matches your search")).toBeTruthy();
  });

  it("shows a retryable error when the team can't load", async () => {
    mocks.dashboard.mockRejectedValue(new Error("Network Error"));
    mount();
    expect(await screen.findByText("Couldn't load your team")).toBeTruthy();
    expect(screen.getByRole("button", { name: /retry/i })).toBeTruthy();
  });
});
