import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mocks = vi.hoisted(() => ({
  getAdmins: vi.fn(),
  getCompanyDetails: vi.fn(),
  getCompanyUsers: vi.fn(),
  getCompanyResumes: vi.fn(),
  getCompanyWallets: vi.fn(),
  getSubscriptions: vi.fn(),
}));

vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return {
    ...actual,
    superAdminApi: {
      ...actual.superAdminApi,
      getAdmins: mocks.getAdmins,
      getCompanyDetails: mocks.getCompanyDetails,
      getCompanyUsers: mocks.getCompanyUsers,
      getCompanyResumes: mocks.getCompanyResumes,
      getSubscriptions: mocks.getSubscriptions,
    },
    creditsApi: { ...actual.creditsApi, getCompanyWallets: mocks.getCompanyWallets },
  };
});

import AdminsPage from "./Admins";

const admin = { id: 3, name: "Acme", admin_name: "Asha Rao", email: "asha@acme.test", industry: "Tech", is_active: true, is_blocked: false, remaining_credits: 12 };

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><MemoryRouter><AdminsPage /></MemoryRouter></QueryClientProvider>);
}

describe("Super-admin Admins", () => {
  beforeEach(() => {
    cleanup();
    Object.values(mocks).forEach((m) => m.mockReset());
    mocks.getAdmins.mockResolvedValue({ data: { items: [admin], total: 1 } });
    mocks.getCompanyDetails.mockResolvedValue({ data: {
      current_plan: "Enterprise",
      joined_date: "2026-11-01",
      total_analyses: 4,
      purchased_credits: 20,
      consumed_credits: -8,
      credit_history: [
        { date: "2026-11-02", description: "Analysis", type: "Used", amount: 5 },
        { date: "2026-11-01", description: "Top-up", type: "Purchased", amount: 20 },
      ],
    } });
    mocks.getCompanyUsers.mockResolvedValue({ data: { items: [{ id: 1, name: "Ravi", email: "ravi@acme.test", role_id: 2, is_active: true }], total: 27 } });
    mocks.getCompanyResumes.mockResolvedValue({ data: { items: [], total: 0 } });
    mocks.getCompanyWallets.mockResolvedValue({ plan: { name: "Growth", product_scope: "BOTH" }, wallets: [{ credit_type: "pie_report", label: "PIE Report", balance: 12, enabled: true }] });
    mocks.getSubscriptions.mockResolvedValue([]);
  });

  it("lists admins and shows the company's real plan and totals, not placeholders", async () => {
    mount();
    expect(await screen.findByText("Asha Rao")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "View details for Asha Rao" }));
    const plan = await screen.findByTestId("sa-plan");
    expect(await within(plan).findByText("Growth")).toBeTruthy();
    expect(screen.queryByText("Enterprise")).toBeNull();
    expect(await screen.findByText("Team users (27)")).toBeTruthy();
    expect(screen.getByText("8")).toBeTruthy();
  });

  it("shows used credits with a single minus sign", async () => {
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "View details for Asha Rao" }));
    fireEvent.mouseDown(await screen.findByRole("tab", { name: "Credit history" }));
    expect(await screen.findByText("−5")).toBeTruthy();
    expect(screen.getByText("+20")).toBeTruthy();
  });

  it("only allows a credit grant above zero", async () => {
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "View details for Asha Rao" }));
    fireEvent.click(await screen.findByRole("button", { name: /Credits & plan/ }));
    await screen.findByTestId("sa-wallets");
    const submit = screen.getByRole("button", { name: /PIE Report credits/ });
    expect((submit as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText(/Amount/), { target: { value: "15" } });
    expect((screen.getByRole("button", { name: /Add 15 PIE Report credits/ }) as HTMLButtonElement).disabled).toBe(false);
  });
});
