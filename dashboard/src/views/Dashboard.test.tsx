import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({ dashboard: vi.fn(), team: vi.fn(), codes: ["PIE"] }));

vi.mock("@pie/auth", async (importOriginal) => ({
  ...await importOriginal<typeof import("@pie/auth")>(),
  useAuth: () => ({ user: { role: "user", originalRole: "ANALYZER", features: mocks.codes.map(code => ({ code })) } }),
}));
vi.mock("./UnifiedOverview", () => ({ UnifiedOverview: () => null }));
vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return { ...actual, adminApi: { ...actual.adminApi, getDashboard: mocks.dashboard, getTeamDashboard: mocks.team } };
});

import AdminDashboard from "./Dashboard";

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter><AdminDashboard /></MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("AdminDashboard (real API data)", () => {
  beforeEach(() => {
    cleanup();
    mocks.dashboard.mockReset();
    mocks.codes = ["PIE"];
  });

  it("hides both analysis actions for a Hire-only user", async () => {
    mocks.codes = ["HIRE"];
    mocks.dashboard.mockResolvedValue({ data: { recent_analyses: [] } });
    mount();
    await screen.findByText("No analyses yet");
    expect(screen.queryAllByRole("button", { name: "New CV analysis" })).toHaveLength(0);
  });

  it("renders analyses and the average score from the API", async () => {
    mocks.dashboard.mockResolvedValue({ data: {
      jds_uploaded: 2, cvs_analysed: 1, credits_remaining: 40, avg_hiring_score: 77.5,
      recent_analyses: [{ analysis_id: 9, job_title: "Data Engineer", candidate_name: "Asha Rao", score: 82, decision: "Strong Hire", success_pct: 70, created_at: null }],
    } });
    mount();
    expect(await screen.findByText("Asha Rao")).toBeTruthy();
    expect(screen.getByText("77.5")).toBeTruthy();
    expect(screen.getByText("Data Engineer")).toBeTruthy();
  });

  it("shows an empty state instead of sample candidates", async () => {
    mocks.dashboard.mockResolvedValue({ data: { jds_uploaded: 0, cvs_analysed: 0, credits_remaining: 0, avg_hiring_score: null, recent_analyses: [] } });
    mount();
    expect(await screen.findByText(/No analyses yet/)).toBeTruthy();
    expect(screen.getByText("—")).toBeTruthy();
  });

  it("shows an error state with retry when the API fails", async () => {
    mocks.dashboard.mockRejectedValue(new Error("Network Error"));
    mount();
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByText(/Network Error/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
    expect(screen.getByText(/Couldn't load recent analyses/)).toBeTruthy();
  });
});
