import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { IntelligencePage } from "./intelligence-page";

const read = vi.hoisted(() => vi.fn());
vi.mock("@pie/hire/utils/session-client", () => ({ readSession: () => ({ token: "cookie-session" }) }));
vi.mock("@pie/hire/components/ui-kit", () => ({ AppShell: ({ children }: { children: React.ReactNode }) => children }));
vi.mock("@pie/api-client", async (original) => ({
  ...await original<typeof import("@pie/api-client")>(),
  fnIntelligenceAccess: async () => ({ enabled: true }),
  fnIntelligenceRead: read,
}));

afterEach(() => {
  cleanup();
  read.mockReset();
});

it("keeps search active and hides the previous page until the requested rows arrive", async () => {
  const data = { total: 26, pending: 26, completed: 0, jobs: [], clients: [], recruiters: [], stages: [] };
  const row = { id: "old", full_name: "First applicant", title: "Designer" };
  let resolveNext!: (value: unknown) => void;
  read.mockResolvedValueOnce({ ...data, rows: [row] })
    .mockReturnValueOnce(new Promise(resolve => { resolveNext = resolve; }));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><MemoryRouter><IntelligencePage /></MemoryRouter></QueryClientProvider>);
  const input = await screen.findByLabelText("Search intelligence");
  expect(screen.getByText("First applicant")).toBeTruthy();
  fireEvent.click(screen.getByLabelText("Next page"));
  expect(await screen.findByText("Updating applications…")).toBeTruthy();
  expect(screen.queryByText("First applicant")).toBeNull();
  expect(screen.queryByText("26–26 of 26")).toBeNull();
  expect(screen.getByLabelText("Search intelligence")).toBe(input);
  resolveNext({ ...data, rows: [{ ...row, id: "new", full_name: "Last applicant" }] });
  expect(await screen.findByText("Last applicant")).toBeTruthy();
  expect(screen.getByText("26–26 of 26")).toBeTruthy();
  client.clear();
});

it("submits one debounced text search, numeric paging and allowlisted sorting", async () => {
  read.mockResolvedValue({ total: 51, pending: 0, completed: 0, rows: [], jobs: [], clients: [], recruiters: [], stages: [] });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 0 } } });
  render(<QueryClientProvider client={client}><MemoryRouter><IntelligencePage /></MemoryRouter></QueryClientProvider>);
  const field = await screen.findByLabelText("Search intelligence");
  const latest = () => read.mock.calls.at(-1)?.[0].data.filters;
  expect((screen.getByLabelText("Rows per page") as HTMLSelectElement).value).toBe("25");
  for (const value of ["D", "De", "Dem", "Demo"]) fireEvent.change(field, { target: { value } });
  await waitFor(() => expect(latest()).toMatchObject({ q: "Demo", page: 0, size: 25 }), { timeout: 5000 });
  expect(read).toHaveBeenCalledTimes(2);
  fireEvent.change(screen.getByLabelText("Rows per page"), { target: { value: "50" } });
  await waitFor(() => expect(latest().size).toBe(50));
  fireEvent.click(await screen.findByLabelText("Next page"));
  await waitFor(() => expect(latest().page).toBe(1));
  fireEvent.click(await screen.findByRole("button", { name: "Job" }));
  await waitFor(() => expect(latest()).toMatchObject({ sort: "job", direction: "asc", page: 0 }));
  fireEvent.click(screen.getByText("Clear filters"));
  await waitFor(() => expect(latest()).toEqual({ page: 0, size: 25, sort: "created", direction: "desc" }));
  client.clear();
});
