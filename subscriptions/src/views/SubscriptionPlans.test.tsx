import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({
  list: vi.fn(), create: vi.fn(), update: vi.fn(), wallets: vi.fn(), role: "super_admin",
  request: vi.fn(), mine: vi.fn(), pending: vi.fn(), assign: vi.fn(), toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("@pie/auth", () => ({ useAuth: () => ({ user: { role: mocks.role } }), hasFeature: () => true }));
vi.mock("sonner", () => ({ toast: mocks.toast }));
vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return {
    ...actual,
    superAdminApi: { ...actual.superAdminApi, getSubscriptions: mocks.list, createSubscription: mocks.create, updateSubscription: mocks.update },
    creditsApi: { ...actual.creditsApi, getWallets: mocks.wallets, assignPlan: mocks.assign },
    planRequestsApi: { request: mocks.request, getMine: mocks.mine, listPending: mocks.pending },
  };
});

import SubscriptionPlans from "./SubscriptionPlans";

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<MemoryRouter><QueryClientProvider client={client}><SubscriptionPlans /></QueryClientProvider></MemoryRouter>);
}

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.role = "super_admin";
  mocks.list.mockResolvedValue([
    { id: 1, name: "Starter", price: 49, description: "", features: [], is_popular: false, product_scope: "HIRE", pie_report_credits: 0, hire_credits: 100 },
  ]);
  mocks.create.mockResolvedValue({});
  mocks.update.mockResolvedValue({});
  mocks.mine.mockResolvedValue({ success: true, data: null });
  mocks.pending.mockResolvedValue({ success: true, data: { items: [], total: 0 } });
});

describe("Super Admin subscription plans", () => {
  it("shows the scope badge and per-type credit amounts on plan cards", async () => {
    const ui = mount();
    expect((await ui.findByTestId("plan-scope-badge")).textContent).toBe("Hire");
    const credits = ui.getByTestId("plan-credits").textContent || "";
    expect(credits).toContain("Hire");
    expect(credits).toContain("100/mo");
    expect(credits).not.toContain("Pie");
    expect(ui.getByText("₹49")).toBeTruthy();
    expect(ui.container.textContent).not.toContain("$49");
    expect(ui.container.textContent).not.toContain("/ month");
  });

  it("labels the plan price field in rupees", async () => {
    const ui = mount();
    await ui.findByTestId("plan-scope-badge");
    fireEvent.click(ui.getByRole("button", { name: /add plan/i }));
    expect(ui.getByLabelText("Price (₹)")).toBeTruthy();
  });

  it("switches credit inputs with the PIE | Hire | PieHire toggle and sends only in-scope credits", async () => {
    const ui = mount();
    await ui.findByTestId("plan-scope-badge");
    fireEvent.click(ui.getByRole("button", { name: /add plan/i }));
    const inputs = () => ui.getByTestId("plan-credit-inputs");
    expect(inputs().querySelectorAll("input")).toHaveLength(2); // PieHire (BOTH) by default

    fireEvent.click(ui.getByRole("radio", { name: "PIE" }));
    expect(inputs().querySelectorAll("input")).toHaveLength(1);
    expect(ui.getByLabelText("Pie credits / month")).toBeTruthy();

    fireEvent.click(ui.getByRole("radio", { name: "PieHire" }));
    fireEvent.change(ui.getByLabelText("Hire credits / month"), { target: { value: "40" } });
    fireEvent.change(ui.getByLabelText("Pie credits / month"), { target: { value: "25" } });
    fireEvent.click(ui.getByRole("radio", { name: "Hire" }));
    expect(ui.queryByLabelText("Pie credits / month")).toBeNull();
    expect(ui.getByLabelText("Hire credits / month")).toBeTruthy();

    fireEvent.change(ui.getByLabelText(/Name/), { target: { value: "Professional" } });
    fireEvent.click(ui.getByRole("button", { name: /create plan/i }));
    await waitFor(() => expect(mocks.create).toHaveBeenCalled());
    expect(mocks.create.mock.calls[0][0]).toMatchObject({
      name: "Professional", product_scope: "HIRE", pie_report_credits: 0, hire_credits: 40,
    });
  });
});

describe("Super Admin editing an existing plan", () => {
  beforeEach(() => {
    mocks.list.mockResolvedValue([
      { id: 7, name: "Pie", price: 499, description: "", features: [], is_popular: false, product_scope: "BOTH", pie_report_credits: 10, hire_credits: 10 },
    ]);
  });

  async function openEdit(ui: ReturnType<typeof mount>) {
    fireEvent.click(await ui.findByRole("button", { name: "Edit Pie plan" }));
    return ui.findByRole("dialog");
  }

  it("shows the current name, price and credits and saves the new price and credits", async () => {
    const ui = mount();
    const dialog = await openEdit(ui);
    const name = within(dialog).getByLabelText(/Name/) as HTMLInputElement;
    expect(name.tagName).toBe("INPUT");
    expect(name.value).toBe("Pie");
    expect((within(dialog).getByLabelText("Price (₹)") as HTMLInputElement).value).toBe("499");
    expect((within(dialog).getByLabelText("Pie credits / month") as HTMLInputElement).value).toBe("10");
    expect((within(dialog).getByLabelText("Hire credits / month") as HTMLInputElement).value).toBe("10");

    fireEvent.change(within(dialog).getByLabelText("Price (₹)"), { target: { value: "599" } });
    fireEvent.change(within(dialog).getByLabelText("Pie credits / month"), { target: { value: "12" } });
    fireEvent.change(within(dialog).getByLabelText("Hire credits / month"), { target: { value: "8" } });
    fireEvent.click(within(dialog).getByRole("button", { name: /save changes/i }));
    await waitFor(() => expect(mocks.update).toHaveBeenCalled());
    expect(mocks.update.mock.calls[0][0]).toBe(7);
    expect(mocks.update.mock.calls[0][1]).toMatchObject({ name: "Pie", price: 599, pie_report_credits: 12, hire_credits: 8 });
  });

  it("does not save a negative price or fractional credits", async () => {
    const ui = mount();
    const dialog = await openEdit(ui);
    fireEvent.change(within(dialog).getByLabelText("Price (₹)"), { target: { value: "-1" } });
    fireEvent.change(within(dialog).getByLabelText("Pie credits / month"), { target: { value: "2.5" } });
    fireEvent.click(within(dialog).getByRole("button", { name: /save changes/i }));
    expect(await within(dialog).findByText("Price must be 0 or more")).toBeTruthy();
    expect(within(dialog).getByText("Pie credits must be a whole number, 0 or more")).toBeTruthy();
    expect(mocks.update).not.toHaveBeenCalled();
  });
});

describe("Company admin subscription page", () => {
  it("shows the current plan with wallet balances and marks it in the plan list", async () => {
    mocks.role = "admin";
    mocks.wallets.mockResolvedValue({
      plan: { id: 1, name: "Starter", product_scope: "HIRE" },
      wallets: [{ credit_type: "hire", label: "Hire", feature: "HIRE", enabled: true, balance: 0, monthly_allowance: 100, updated_at: null }],
      user_allocation: null,
    });
    const ui = mount();
    expect(await ui.findByText("Current plan")).toBeTruthy();
    expect(ui.getByText("Hire credits")).toBeTruthy();
    expect(ui.getByText("Your plan")).toBeTruthy();
    expect(ui.queryByRole("button", { name: /add plan/i })).toBeNull();
    expect(ui.queryByRole("button", { name: /choose plan/i })).toBeNull();
  });
});

describe("Request this plan (company Admin)", () => {
  const plans = [
    { id: 1, name: "Starter", price: 49, description: "", features: [], is_popular: false, product_scope: "HIRE", pie_report_credits: 0, hire_credits: 100 },
    { id: 2, name: "Everything", price: 199, description: "", features: [], is_popular: false, product_scope: "BOTH", pie_report_credits: 50, hire_credits: 100 },
  ];
  const wallets = { plan: { id: 1, name: "Starter", product_scope: "HIRE" }, wallets: [], user_allocation: null };
  const mineRequest = { company_id: 9, plan_id: 2, plan_name: "Everything", product_scope: "BOTH", requested_by: "a@x.io", requested_at: "2026-12-07T10:00:00Z" };

  beforeEach(() => {
    mocks.role = "admin";
    mocks.list.mockResolvedValue(plans);
    mocks.wallets.mockResolvedValue(wallets);
  });

  it("offers the button on plans other than the current one, with the scope on the card", async () => {
    const ui = mount();
    await ui.findByText("Everything");
    expect(ui.getAllByRole("button", { name: "Request this plan" })).toHaveLength(1);
    const badges = ui.getAllByTestId("plan-scope-badge").map((b) => b.textContent);
    expect(badges).toEqual(["Hire", "PieHire"]);
    expect(ui.getByText("Your plan")).toBeTruthy();
  });

  it("asks to confirm, sends the request and shows a success toast", async () => {
    mocks.request.mockResolvedValue({ success: true, message: "Your request for the 'Everything' plan was sent to the PIE team.", data: { request: mineRequest, already_requested: false, notified: 1 } });
    const ui = mount();
    fireEvent.click(await ui.findByRole("button", { name: "Request this plan" }));
    const dialog = await ui.findByRole("dialog");
    expect(within(dialog).getByText("Request the Everything plan?")).toBeTruthy();
    expect(dialog.textContent).toContain("PieHire");
    expect(mocks.request).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: "Send request" }));
    await waitFor(() => expect(mocks.request).toHaveBeenCalledWith(2));
    await waitFor(() => expect(mocks.toast.success).toHaveBeenCalledWith(expect.stringContaining("sent to the PIE team")));
    await waitFor(() => expect(ui.queryByRole("dialog")).toBeNull());
  });

  it("does not send anything when the confirm step is cancelled", async () => {
    const ui = mount();
    fireEvent.click(await ui.findByRole("button", { name: "Request this plan" }));
    fireEvent.click(within(await ui.findByRole("dialog")).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(ui.queryByRole("dialog")).toBeNull());
    expect(mocks.request).not.toHaveBeenCalled();
  });

  it("shows the server's reason in an error toast", async () => {
    mocks.request.mockRejectedValue(new Error("Your company is already on this plan."));
    const ui = mount();
    fireEvent.click(await ui.findByRole("button", { name: "Request this plan" }));
    fireEvent.click(within(await ui.findByRole("dialog")).getByRole("button", { name: "Send request" }));
    await waitFor(() => expect(mocks.toast.error).toHaveBeenCalledWith("Your company is already on this plan."));
  });

  it("shows 'Requested, awaiting approval' on the requested plan and disables it", async () => {
    mocks.mine.mockResolvedValue({ success: true, data: mineRequest });
    const ui = mount();
    const waiting = await ui.findByRole("button", { name: /Requested, awaiting approval/ });
    expect((waiting as HTMLButtonElement).disabled).toBe(true);
    expect(ui.queryByRole("button", { name: "Request this plan" })).toBeNull();
  });

  it("hides the button from users who are not Admins", async () => {
    mocks.role = "user";
    const ui = mount();
    await ui.findByText("Everything");
    expect(ui.queryByRole("button", { name: /request this plan/i })).toBeNull();
    expect(mocks.mine).not.toHaveBeenCalled();
  });
});

describe("Plan requests (Super Admin)", () => {
  const item = { company_id: 9, company_name: "Acme", company_email: "a@x.io", plan_id: 1, plan_name: "Starter", product_scope: "HIRE", requested_by: "a@x.io", requested_at: "2026-12-07T10:00:00Z" };

  it("lists waiting requests and assigns the plan after a confirm step", async () => {
    mocks.pending.mockResolvedValue({ success: true, data: { items: [item], total: 1 } });
    mocks.assign.mockResolvedValue({ success: true, message: "Plan 'Starter' assigned.", data: {} });
    const ui = mount();
    const list = await ui.findByRole("list", { name: "Plan requests waiting for approval" });
    expect(list.textContent).toContain("Acme");
    expect(list.textContent).toContain("Hire");
    expect(list.textContent).toContain("15:30 IST");
    expect(ui.queryByRole("button", { name: "Request this plan" })).toBeNull();
    fireEvent.click(within(list).getByRole("button", { name: "Assign Starter" }));
    const dialog = await ui.findByRole("dialog");
    expect(mocks.assign).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: "Assign plan" }));
    await waitFor(() => expect(mocks.assign).toHaveBeenCalledWith(9, 1));
    await waitFor(() => expect(mocks.toast.success).toHaveBeenCalledWith("Plan 'Starter' assigned."));
  });

  it("shows nothing when no request is waiting", async () => {
    const ui = mount();
    await ui.findByTestId("plan-scope-badge");
    expect(ui.queryByText("Plan requests")).toBeNull();
  });
});
