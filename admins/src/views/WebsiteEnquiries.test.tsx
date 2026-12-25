import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mocks = vi.hoisted(() => ({ list: vi.fn(), handled: vi.fn() }));

vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return { ...actual, contactApi: { ...actual.contactApi, listEnquiries: mocks.list, markHandled: mocks.handled } };
});

import WebsiteEnquiriesPage from "./WebsiteEnquiries";

const items = [
  { id: 2, name: "Ravi Kumar", email: "ravi@beta.test", phone: null, company: "Beta", message: "Pricing?", status: "new", created_at: "2026-12-25T10:00:00Z", handled_at: null },
  { id: 1, name: "Asha Rao", email: "asha@acme.test", phone: "9876543210", company: "Acme", message: "Two Java roles", status: "handled", created_at: "2026-12-24T10:00:00Z", handled_at: "2026-12-25T09:00:00Z" },
];

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><WebsiteEnquiriesPage /></QueryClientProvider>);
}

describe("Website Enquiries (Super Admin)", () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
    mocks.list.mockResolvedValue({ success: true, data: { items, page: 1, page_size: 20, total: 2 } });
    mocks.handled.mockResolvedValue({ success: true, message: "Enquiry marked as handled.", data: { ...items[0], status: "handled" } });
  });

  it("lists enquiries with contact details and status", async () => {
    mount();
    expect(await screen.findByText("Ravi Kumar")).toBeTruthy();
    expect(screen.getByText("asha@acme.test")).toBeTruthy();
    expect(screen.getByText("9876543210")).toBeTruthy();
    expect(screen.getByText("Two Java roles")).toBeTruthy();
    expect(screen.getByText("New")).toBeTruthy();
    expect(screen.getByText("Handled")).toBeTruthy();
    expect(mocks.list).toHaveBeenCalledWith(1, 20);
  });

  it("marks a new enquiry as handled", async () => {
    mount();
    await screen.findByText("Ravi Kumar");
    const buttons = screen.getAllByRole("button", { name: "Mark handled" });
    expect(buttons).toHaveLength(1);
    fireEvent.click(buttons[0]);
    await waitFor(() => expect(mocks.handled).toHaveBeenCalledWith(2));
  });

  it("shows an empty state when there are no enquiries", async () => {
    mocks.list.mockResolvedValue({ success: true, data: { items: [], page: 1, page_size: 20, total: 0 } });
    mount();
    expect(await screen.findByText("No website enquiries yet")).toBeTruthy();
  });
});
