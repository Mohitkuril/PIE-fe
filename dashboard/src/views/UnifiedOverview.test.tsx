import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import type { UnifiedDashboard } from "@pie/api-client";

const mocks = vi.hoisted(() => ({ features: ["PIE", "HIRE"] as string[], unified: vi.fn(), analyses: vi.fn(), ledger: vi.fn(), ats: vi.fn() }));

vi.mock("@pie/auth", () => ({
  useAuth: () => ({ user: { role: "admin" } }),
  hasFeature: (_u: unknown, code: string) => mocks.features.includes(code),
}));
vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return {
    ...actual,
    creditsApi: { ...actual.creditsApi, getUnifiedDashboard: mocks.unified, getLedger: mocks.ledger },
    adminApi: { ...actual.adminApi, getAnalyses: mocks.analyses },
    fnAtsDashboard: mocks.ats,
  };
});

import { UnifiedOverview } from "./UnifiedOverview";

const wallet = (credit_type: "pie_report" | "ai_screening" | "ai_interview", label: string, feature: "PIE" | "HIRE", balance: number) =>
  ({ credit_type, label, feature, enabled: true, balance, monthly_allowance: 0, updated_at: null });

const payload: UnifiedDashboard = {
  scope: "company",
  features: ["PIE", "HIRE"],
  shared: {
    job_descriptions: { total: 4, open: 3 },
    candidate_pool: { total: 12 },
    credits: [wallet("pie_report", "PIE Report", "PIE", 50), wallet("ai_screening", "AI Screening", "HIRE", 7), wallet("ai_interview", "AI Interview", "HIRE", 0)],
  },
  pie: {
    analyses: { total: 9, completed: 8, pending: 1, failed: 0 },
    average_score: 71.5,
    recent: [{ analysis_id: 3, job_description_id: 2, job_title: "Backend Engineer", candidate_name: "Asha Rao", score: 82, status: "COMPLETED", created_at: null }],
  },
  hire: {
    organization_id: "org-1",
    roles: { active: 2, total: 3 },
    candidates: { total: 15, pending_review: 4 },
    interviews: { upcoming: 1 },
    assessments: { open: 2, in_progress: 1, completed: 5 },
    recent_activity: [{ id: "a1", candidate_id: "c1", candidate_name: "Kiran", kind: "stage", summary: "Moved to interview", created_at: null }],
  },
};

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter><UnifiedOverview base="/admin" canAnalyze /></MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.unified.mockResolvedValue(payload);
  mocks.analyses.mockResolvedValue({ data: { items: [], total: 0 } });
  mocks.ledger.mockResolvedValue({ items: [], total: 0, page: 1, page_size: 100 });
  mocks.ats.mockResolvedValue({ stageCounts: {} });
});

describe("unified admin dashboard", () => {
  it("shows shared KPIs, PIE and Hire sections for an Admin with both features", async () => {
    mocks.features = ["PIE", "HIRE"];
    const ui = mount();
    expect(await ui.findByTestId("unified-shared")).toBeTruthy();
    expect(ui.getByTestId("unified-shared").textContent).toContain("Candidate Pool");
    expect(ui.getByText("AI Screening credits")).toBeTruthy();
    expect(ui.getByTestId("unified-pie").textContent).toContain("Asha Rao");
    expect(ui.getByTestId("unified-hire").textContent).toContain("Moved to interview");
    expect(ui.getByTestId("unified-quick-links").textContent).toContain("ATS");
  });

  it("hides the Hire section and Hire wallets from a PIE-only Admin", async () => {
    mocks.features = ["PIE"];
    const ui = mount();
    expect(await ui.findByTestId("unified-pie")).toBeTruthy();
    expect(ui.queryByTestId("unified-hire")).toBeNull();
    expect(ui.queryByText("AI Screening credits")).toBeNull();
    expect(ui.getByText("PIE Report credits")).toBeTruthy();
  });

  it("hides the PIE section from a Hire-only Admin", async () => {
    mocks.features = ["HIRE"];
    const ui = mount();
    expect(await ui.findByTestId("unified-hire")).toBeTruthy();
    expect(ui.queryByTestId("unified-pie")).toBeNull();
    expect(ui.queryByText("PIE Report credits")).toBeNull();
    expect(ui.getByTestId("unified-quick-links").textContent).not.toContain("New CV Analysis");
  });

  it("adds charts from the live API: PIE charts, credits used vs remaining and the Hire pipeline", async () => {
    mocks.features = ["PIE", "HIRE"];
    const ui = mount();
    expect(await ui.findByTestId("unified-pie-charts")).toBeTruthy();
    expect(ui.getByText("Credits used vs remaining")).toBeTruthy();
    expect(await ui.findByText("No candidates in the pipeline yet.")).toBeTruthy();
    expect(mocks.analyses).toHaveBeenCalledWith(1, 100);
    expect(mocks.ats).toHaveBeenCalled();
  });

  it("skips the pipeline chart until Hire has been opened once", async () => {
    mocks.features = ["PIE", "HIRE"];
    mocks.unified.mockResolvedValue({ ...payload, hire: { ...payload.hire!, organization_id: null } });
    const ui = mount();
    expect(await ui.findByTestId("unified-hire")).toBeTruthy();
    expect(ui.queryByText("Pipeline by stage")).toBeNull();
    expect(mocks.ats).not.toHaveBeenCalled();
  });
});
