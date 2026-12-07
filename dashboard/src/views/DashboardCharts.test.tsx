import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mocks = vi.hoisted(() => ({ analyses: vi.fn(), ledger: vi.fn(), ats: vi.fn() }));

vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return {
    ...actual,
    creditsApi: { ...actual.creditsApi, getLedger: mocks.ledger },
    adminApi: { ...actual.adminApi, getAnalyses: mocks.analyses },
    fnAtsDashboard: mocks.ats,
  };
});

import { CreditsChart, PieCharts, PipelineChart } from "./DashboardCharts";
import { creditsUsed, scoreBands, weeklyCounts } from "./dashboardChartData";

function mount(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("dashboard chart data", () => {
  it("counts analyses per week for the last 8 weeks, including empty weeks", () => {
    const now = new Date(2026, 11, 6, 12);
    const rows = weeklyCounts([
      { score: 80, created_at: new Date(2026, 11, 5).toISOString() },
      { score: 70, created_at: new Date(2026, 11, 1).toISOString() },
      { score: 60, created_at: new Date(2026, 5, 1).toISOString() },
      { score: 60, created_at: null },
    ], now);
    expect(rows).toHaveLength(8);
    expect(rows.at(-1)?.analyses).toBe(2);
    expect(rows.reduce((t, r) => t + r.analyses, 0)).toBe(2);
  });

  it("counts credit usage as debits less refunds, leaving out grants and user allocations", () => {
    const entries = [
      { credit_type: "pie_report", action_type: "plan_grant", delta: 100 },
      { credit_type: "pie_report", action_type: "user_allocation", delta: -20 },
      { credit_type: "pie_report", action_type: "cv_analysis", delta: -1 },
      { credit_type: "pie_report", action_type: "cv_analysis", delta: -1 },
      { credit_type: "pie_report", action_type: "refund", delta: 1 },
      { credit_type: "ai_screening", action_type: "screening", delta: -4 },
    ];
    expect(creditsUsed(entries, "pie_report")).toBe(1);
    expect(creditsUsed(entries, "ai_screening")).toBe(4);
    expect(creditsUsed(entries, "ai_interview")).toBe(0);
  });

  it("bands only completed, scored analyses", () => {
    const bands = scoreBands([
      { score: 95, status: "COMPLETED" },
      { score: 50, status: "COMPLETED" },
      { score: 77, status: "PENDING" },
      { score: null, status: "COMPLETED" },
    ]);
    expect(bands.find((b) => b.band === "90–100")?.candidates).toBe(1);
    expect(bands.find((b) => b.band === "40–59")?.candidates).toBe(1);
    expect(bands.reduce((t, b) => t + b.candidates, 0)).toBe(2);
  });
});

describe("dashboard charts", () => {
  beforeEach(() => {
    cleanup();
    Object.values(mocks).forEach((m) => m.mockReset());
  });

  it("shows empty states, not sample numbers, when there is no data", async () => {
    mocks.analyses.mockResolvedValue({ data: { items: [], total: 0 } });
    mocks.ats.mockResolvedValue({ stageCounts: { sourced: 0 } });
    mount(<><PieCharts /><PipelineChart onOpen={() => {}} /></>);
    expect(await screen.findByText("No CV analyses in the last 8 weeks.")).toBeTruthy();
    expect(screen.getByText("No scored analyses yet.")).toBeTruthy();
    expect(await screen.findByText("No candidates in the pipeline yet.")).toBeTruthy();
  });

  it("lists every pipeline stage with its real count", async () => {
    mocks.ats.mockResolvedValue({ stageCounts: { sourced: 4, interview: 2, hired: 1 } });
    mount(<PipelineChart onOpen={() => {}} />);
    expect(await screen.findByText("Sourced")).toBeTruthy();
    expect(screen.getByText("4")).toBeTruthy();
    expect(screen.getByText("Rejected")).toBeTruthy();
  });

  it("says how much of the ledger the usage covers", async () => {
    mocks.ledger.mockResolvedValue({ items: [{ credit_type: "pie_report", action_type: "cv_analysis", delta: -3 }], total: 250, page: 1, page_size: 100 });
    mount(<CreditsChart wallets={[{ credit_type: "pie_report", label: "PIE Report", feature: "PIE", enabled: true, balance: 10, monthly_allowance: 0, updated_at: null }]} />);
    expect(await screen.findByText("Used counts the latest 1 of 250 ledger entries")).toBeTruthy();
  });

  it("explains that there are no wallets instead of drawing an empty chart", () => {
    mocks.ledger.mockResolvedValue({ items: [], total: 0, page: 1, page_size: 100 });
    mount(<CreditsChart wallets={[]} />);
    expect(screen.getByText("No credit wallets for your plan.")).toBeTruthy();
  });
});
