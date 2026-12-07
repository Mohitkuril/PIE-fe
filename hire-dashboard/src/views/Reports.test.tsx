import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ReportPage from "./Reports";

const mocks = vi.hoisted(() => ({ report: vi.fn(), candidate: vi.fn() }));
vi.mock("@pie/hire/utils/session-client", () => ({
  readSession: () => ({ token: "t", user: { id: "u", email: "r@b.c", full_name: "Rec", role: "recruiter" } }),
}));
vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return { ...actual, fnGetReport: mocks.report, fnReportCandidate: mocks.candidate };
});

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/hire/reports/r1"]}>
        <Routes><Route path="/hire/reports/:reportId" element={<ReportPage />} /></Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Hire report page", () => {
  it("shows an error with retry when the report fails to load", async () => {
    mocks.report.mockRejectedValueOnce(new Error("Network Error")).mockResolvedValue({ report: null, turns: [] });
    mocks.candidate.mockResolvedValue(null);
    mount();
    expect(await screen.findByText("Couldn't load this report")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /retry/i }));
    expect(await screen.findByText("Report not found")).toBeTruthy();
  });

  it("renders the report with keyboard-friendly section tabs", async () => {
    mocks.report.mockResolvedValue({
      report: {
        id: "r1", attempt_id: "a1", created_at: "2026-12-01T10:00:00Z", recommendation: "Strong Hire",
        technical_score: 80, communication_score: 70, confidence_index: 60, authenticity_score: 90, offer_drop_probability: 10,
        stability_risk: "low", cultural_fit: "Good", behavioral_summary: "Clear thinker.",
        attempts: { candidate_name: "Ana Rao", candidate_email: "ana@example.com", candidate_phone: "999", experience_years: 3, mode: "video" },
        interviews: { title: "Java Developer", role_type: "coding" },
        details: {},
      },
      turns: [],
    });
    mocks.candidate.mockResolvedValue(null);
    mount();
    expect(await screen.findByRole("heading", { name: "Ana Rao" })).toBeTruthy();
    const tablist = screen.getByRole("tablist", { name: "Report sections" });
    expect(screen.getByRole("tab", { name: "Overview" }).getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(tablist, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Authenticity signals" }).getAttribute("aria-selected")).toBe("true");
  });
});
