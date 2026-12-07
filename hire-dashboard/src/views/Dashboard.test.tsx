import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import RecruiterDashboard from "./Dashboard";

const mocks = vi.hoisted(() => ({ interviews: vi.fn(), reports: vi.fn(), jobs: vi.fn() }));
vi.mock("@pie/hire/utils/session-client", () => ({
  readSession: () => ({ token: "t", user: { id: "u", email: "r@b.c", full_name: "Rec", role: "recruiter" } }),
  clearSession: vi.fn(),
}));
vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return { ...actual, fnListInterviews: mocks.interviews, fnListReports: mocks.reports, fnListJobs: mocks.jobs };
});
vi.mock("@/components/overview-panel", () => ({ OverviewPanel: () => <p>overview panel</p> }));
vi.mock("@/components/job-board-panel", () => ({ JobBoardPanel: () => <p>job board</p> }));

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter><RecruiterDashboard /></MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Hire recruiter dashboard", () => {
  it("shows an error with retry instead of zeros when loading fails", async () => {
    mocks.interviews.mockRejectedValueOnce(new Error("Network Error")).mockResolvedValue([]);
    mocks.reports.mockResolvedValue([]);
    mocks.jobs.mockResolvedValue([]);
    mount();
    expect(await screen.findByText("Couldn't load your dashboard")).toBeTruthy();
    expect(screen.queryByText("overview panel")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /retry/i }));
    expect(await screen.findByText("overview panel")).toBeTruthy();
  });

  it("moves between tabs with the arrow keys", async () => {
    mocks.interviews.mockResolvedValue([]);
    mocks.reports.mockResolvedValue([]);
    mocks.jobs.mockResolvedValue([]);
    mount();
    await screen.findByText("overview panel");
    const tablist = screen.getByRole("tablist", { name: "AI interview views" });
    fireEvent.keyDown(tablist, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Add job" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tab", { name: "Summary" }).getAttribute("tabindex")).toBe("-1");
  });

  it("guides a new recruiter from the empty interviews tab into the form", async () => {
    mocks.interviews.mockResolvedValue([]);
    mocks.reports.mockResolvedValue([]);
    mocks.jobs.mockResolvedValue([]);
    mount();
    await screen.findByText("overview panel");
    fireEvent.click(screen.getByRole("tab", { name: "Send interview" }));
    expect(await screen.findByText("No AI interviews yet")).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: /new ai interview/i })[0]!);
    const title = await screen.findByLabelText(/assessment title/i);
    const create = screen.getByRole("button", { name: /create ai interview/i }) as HTMLButtonElement;
    expect(create.disabled).toBe(true);
    expect(screen.getByText(/at least 2 characters/i)).toBeTruthy();
    fireEvent.change(title, { target: { value: "Java Developer — Round 1" } });
    await waitFor(() => expect((screen.getByRole("button", { name: /create ai interview/i }) as HTMLButtonElement).disabled).toBe(false));
  });

  it("shows the hiring pulse without help or example boxes, and opens the form from it", async () => {
    mocks.interviews.mockResolvedValue([]);
    mocks.reports.mockResolvedValue([]);
    mocks.jobs.mockResolvedValue([]);
    mount();
    await screen.findByText("overview panel");
    expect(screen.getByRole("heading", { name: "Send your first AI interview" })).toBeTruthy();
    expect(screen.queryByText(/show an example/i)).toBeNull();
    expect(screen.queryByText(/a report appears here/i)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /new ai interview/i }));
    expect(screen.getByRole("tab", { name: "Send interview" }).getAttribute("aria-selected")).toBe("true");
    expect(await screen.findByLabelText(/assessment title/i)).toBeTruthy();
  });
});
