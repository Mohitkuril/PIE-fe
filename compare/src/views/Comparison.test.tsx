import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

const mocks = vi.hoisted(() => ({ jds: vi.fn(), analyses: vi.fn(), compare: vi.fn() }));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() } }));
vi.mock("@pie/ui/charts/RadarChart", () => ({ default: () => null }));
vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return { ...actual, adminApi: { ...actual.adminApi, getJDs: mocks.jds, getAnalyses: mocks.analyses, getComparison: mocks.compare } };
});

import ComparisonPage from "./Comparison";

const analysis = (id: number, name: string, score: number | null, skill?: number) => ({
  id, candidate_name: name, job_description_id: 2, status: "SUCCESS", score,
  raw_json: { overview: { engine_scores: skill === undefined ? {} : { skill_score: skill } } },
});

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.jds.mockResolvedValue({ data: { items: [{ id: 2, title: "Data Engineer", department: "Data" }] } });
  mocks.analyses.mockResolvedValue({ data: { items: [analysis(1, "Asha Rao", 82, 90), analysis(2, "Ravi Kumar", 74)] } });
  mocks.compare.mockResolvedValue({ data: { candidates: [analysis(1, "Asha Rao", 82, 90), analysis(2, "Ravi Kumar", 74)] } });
});

describe("Candidate comparison", () => {
  it("names the leader, marks the best score per row and shows a dash instead of a made-up number", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <MemoryRouter initialEntries={["/admin/compare?jd=2&analysis_ids=1,2"]}>
        <QueryClientProvider client={client}><ComparisonPage /></QueryClientProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByText("Asha Rao leads on overall score")).toBeTruthy();
    const table = screen.getByRole("table");
    const skillRow = within(table).getByText("Skill match").closest("tr") as HTMLElement;
    const cells = within(skillRow).getAllByRole("cell").map((c) => c.textContent);
    expect(cells).toEqual(["Skill match", "90%", "—"]);
    const overallRow = within(table).getByText("Overall score").closest("tr") as HTMLElement;
    expect(within(overallRow).getByText("82%").className).toContain("text-success");
  });
});
