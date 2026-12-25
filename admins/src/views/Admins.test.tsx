import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mocks = vi.hoisted(() => ({
  getAdmins: vi.fn(),
  getCompanyDetails: vi.fn(),
  getCompanyUsers: vi.fn(),
  getCompanyResumes: vi.fn(),
  getCompanyWallets: vi.fn(),
  getSubscriptions: vi.fn(),
  updateCompany: vi.fn(),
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
      updateCompany: mocks.updateCompany,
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
        { id: 3, date: "2026-11-03", credit_type: "hire", credit: "Hire", description: "Activation grant: 1 Hire credit", type: "Purchased", amount: 1 },
        { id: 2, date: "2026-11-02", credit_type: "pie_report", credit: "Pie", description: "Analysis", type: "Used", amount: -5 },
        { id: 1, date: "2026-11-01", credit_type: "pie_report", credit: "Pie", description: "Top-up", type: "Purchased", amount: 20 },
      ],
    } });
    mocks.getCompanyUsers.mockResolvedValue({ data: { items: [{ id: 1, name: "Ravi", email: "ravi@acme.test", role_id: 2, is_active: true }], total: 27 } });
    mocks.getCompanyResumes.mockResolvedValue({ data: { items: [], total: 0 } });
    mocks.getCompanyWallets.mockResolvedValue({ plan: { name: "Growth", product_scope: "BOTH" }, wallets: [{ credit_type: "pie_report", label: "Pie", balance: 12, enabled: true }] });
    mocks.getSubscriptions.mockResolvedValue([]);
    mocks.updateCompany.mockResolvedValue({ success: true, data: { activation_credits_granted: true } });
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

  it("shows Pie and Hire entries in the credit history", async () => {
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "View details for Asha Rao" }));
    fireEvent.mouseDown(await screen.findByRole("tab", { name: "Credit history" }));
    expect(await screen.findByText("Activation grant: 1 Hire credit")).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "Credit" })).toBeTruthy();
    expect(screen.getByText("Hire")).toBeTruthy();
    expect(screen.getAllByText("Pie")).toHaveLength(2);
  });

  async function openEditFor(name: string) {
    fireEvent.click(await screen.findByRole("button", { name: "View details for " + name }));
    fireEvent.click(await screen.findByRole("button", { name: /^Edit$/ }));
    return screen.findByRole("dialog", { name: "Edit company" });
  }

  it("offers 'Give 1 Pie + 1 Hire credit', checked by default, when activating an inactive company", async () => {
    mocks.getAdmins.mockResolvedValue({ data: { items: [{ ...admin, is_active: false }], total: 1 } });
    mount();
    const dialog = await openEditFor("Asha Rao");
    expect(within(dialog).queryByLabelText("Give 1 Pie + 1 Hire credit")).toBeNull();
    fireEvent.click(within(dialog).getByRole("switch", { name: "Account active" }));
    const box = within(dialog).getByLabelText("Give 1 Pie + 1 Hire credit") as HTMLInputElement;
    expect(box.checked).toBe(true);
    fireEvent.click(within(dialog).getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(mocks.updateCompany).toHaveBeenCalledWith(3, { name: "Acme", is_active: true, is_blocked: false, grant_activation_credits: true }));
  });

  it("sends grant_activation_credits false when the option is unchecked", async () => {
    mocks.getAdmins.mockResolvedValue({ data: { items: [{ ...admin, is_active: false }], total: 1 } });
    mount();
    const dialog = await openEditFor("Asha Rao");
    fireEvent.click(within(dialog).getByRole("switch", { name: "Account active" }));
    fireEvent.click(within(dialog).getByLabelText("Give 1 Pie + 1 Hire credit"));
    fireEvent.click(within(dialog).getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(mocks.updateCompany).toHaveBeenCalledWith(3, expect.objectContaining({ is_active: true, grant_activation_credits: false })));
  });

  it("does not show the credit option when editing a company that is already active", async () => {
    mount();
    const dialog = await openEditFor("Asha Rao");
    expect(within(dialog).queryByLabelText("Give 1 Pie + 1 Hire credit")).toBeNull();
    fireEvent.click(within(dialog).getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(mocks.updateCompany).toHaveBeenCalledWith(3, { name: "Acme", is_active: true, is_blocked: false }));
  });

  it("only allows a credit grant above zero", async () => {
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "View details for Asha Rao" }));
    fireEvent.click(await screen.findByRole("button", { name: /Credits & plan/ }));
    await screen.findByTestId("sa-wallets");
    const submit = screen.getByRole("button", { name: /Pie credits/ });
    expect((submit as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText(/Amount/), { target: { value: "15" } });
    expect((screen.getByRole("button", { name: /Add 15 Pie credits/ }) as HTMLButtonElement).disabled).toBe(false);
  });
});
