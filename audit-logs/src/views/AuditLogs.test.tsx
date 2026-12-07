import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AuditLogsPage from "./AuditLogs";
import { formatAuditTime, shortAction } from "./audit-logs";

const getAuditLogs = vi.fn();
vi.mock("@pie/api-client", () => ({
  superAdminApi: { getAuditLogs: (...args: unknown[]) => getAuditLogs(...args) },
}));

const entry = {
  id: 11,
  created_at: "2026-12-04T14:48:00Z",
  actor_type: "SUPER_ADMIN",
  actor_id: 1,
  actor_email: "root@pie.example.com",
  action: "super_admin.plan.assign",
  target_type: "company",
  target_id: "3",
  company_id: 3,
  success: true,
  ip_address: "127.0.0.1",
  details: { plan_name: "Pro" },
};

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AuditLogsPage />
    </QueryClientProvider>,
  );
}

describe("formatAuditTime", () => {
  it("renders a UTC instant in India Standard Time", () => {
    // 14:48 UTC on 4 Dec is 20:18 IST
    expect(formatAuditTime("2026-12-04T14:48:00Z")).toMatch(/20:18:00/);
    expect(formatAuditTime("2026-12-04T14:48:00Z")).toMatch(/IST/);
  });
});

describe("AuditLogsPage details", () => {
  beforeEach(() => getAuditLogs.mockReset());

  it("expands a row to show the full details", async () => {
    getAuditLogs.mockResolvedValue({ items: [entry], page: 1, page_size: 20, total: 1 });
    mount();
    const toggle = await screen.findByRole("button", { expanded: false });
    fireEvent.click(toggle);
    expect(screen.getByText(/"plan_name": "Pro"/)).toBeTruthy();
  });
});

describe("AuditLogsPage", () => {
  beforeEach(() => {
    getAuditLogs.mockReset();
    getAuditLogs.mockResolvedValue({ items: [entry], page: 1, page_size: 20, total: 21 });
  });

  it("loads the first page and lists events", async () => {
    mount();
    await waitFor(() => expect(screen.getByText("plan.assign")).toBeTruthy());
    expect(getAuditLogs.mock.calls[0][0]).toMatchObject({ page: 1, page_size: 20 });
    expect(screen.getByText("root@pie.example.com")).toBeTruthy();
    expect(screen.getByText("company #3")).toBeTruthy();
    expect(screen.getByText(/Showing/)).toBeTruthy();
  });

  it("sends action, actor, and date filters and paginates", async () => {
    mount();
    await waitFor(() => expect(getAuditLogs).toHaveBeenCalledTimes(1));
    fireEvent.change(screen.getByLabelText("Action"), { target: { value: "super_admin." } });
    fireEvent.change(screen.getByLabelText("From date"), { target: { value: "2026-12-01" } });
    fireEvent.change(screen.getByLabelText("To date"), { target: { value: "2026-12-04" } });
    fireEvent.change(screen.getByLabelText("Actor email"), { target: { value: " root@pie.example.com " } });
    fireEvent.click(screen.getByText("Apply actor filter"));
    await waitFor(() => expect(getAuditLogs).toHaveBeenCalledTimes(5));
    expect(getAuditLogs.mock.calls.at(-1)?.[0]).toEqual({
      page: 1,
      page_size: 20,
      action: "super_admin.",
      actor_email: "root@pie.example.com",
      since: "2026-12-01",
      until: "2026-12-04",
      success: undefined,
    });
    fireEvent.click(screen.getByText("Next"));
    await waitFor(() => expect(getAuditLogs.mock.calls.at(-1)?.[0].page).toBe(2));
  });

  it("has a filter that finds plan requests from Admins", async () => {
    mount();
    await waitFor(() => expect(getAuditLogs).toHaveBeenCalledTimes(1));
    fireEvent.change(screen.getByLabelText("Action"), { target: { value: "admin.plan.request" } });
    await waitFor(() => expect(getAuditLogs.mock.calls.at(-1)?.[0].action).toBe("admin.plan.request"));
    expect(screen.getByRole("option", { name: "Plan requests (from Admins)" })).toBeTruthy();
  });

  it("shortens action names for the table", () => {
    expect(shortAction("super_admin.plan.assign")).toBe("plan.assign");
    expect(shortAction("auth.login.failed")).toBe("login.failed");
  });
});
