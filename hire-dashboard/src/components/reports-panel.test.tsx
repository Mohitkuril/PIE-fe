import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { ReportsPanel } from "./reports-panel";

vi.mock("@/utils/report-pdf", () => ({ downloadReportPdf: vi.fn() }));

const row = (id: string, name: string, tech: number) => ({
  id,
  attempt_id: `a-${id}`,
  created_at: "2026-12-01T10:00:00Z",
  technical_score: tech,
  communication_score: 70,
  confidence_index: 65,
  authenticity_score: 90,
  recommendation: "Strong Hire",
  attempts: { candidate_name: name, candidate_email: `${name.toLowerCase()}@example.com`, mode: "video", experience_years: 3 },
  interviews: { title: "Java Developer" },
  outcome: null,
});

function mount(props: Partial<React.ComponentProps<typeof ReportsPanel>> = {}) {
  const client = new QueryClient();
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ReportsPanel token="t" rows={[]} loading={false} filter="all" onFilterChange={() => {}} {...props} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(cleanup);

describe("ReportsPanel states", () => {
  it("shows a loading placeholder while reports load", () => {
    mount({ loading: true });
    expect(screen.getAllByRole("status").length).toBeGreaterThan(0);
  });

  it("shows the error with a working retry", () => {
    const onRetry = vi.fn();
    mount({ error: new Error("Network Error"), onRetry });
    expect(screen.getByText("Couldn't load reports")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("explains the empty state and links to sending an interview", () => {
    const onSendInterview = vi.fn();
    mount({ onSendInterview });
    expect(screen.getByText("No completed assessments yet")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /send interview/i }));
    expect(onSendInterview).toHaveBeenCalledOnce();
  });
});

describe("ReportsPanel list", () => {
  const rows = [row("1", "Ana", 80), row("2", "Ben", 60)];

  it("counts, searches and recovers from a search with no match", () => {
    mount({ rows });
    expect(screen.getByText("2 reports")).toBeTruthy();
    fireEvent.change(screen.getByRole("searchbox", { name: "Search reports" }), { target: { value: "ana" } });
    expect(screen.getByText("1 of 2 reports")).toBeTruthy();
    fireEvent.change(screen.getByRole("searchbox", { name: "Search reports" }), { target: { value: "zzz" } });
    expect(screen.getByText("No reports match")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /clear search and filter/i }));
    expect(screen.getByText("2 reports")).toBeTruthy();
  });

  it("marks the active sort button and reverses it on a second click", () => {
    mount({ rows });
    const newest = screen.getByRole("button", { name: /sort by newest/i });
    expect(newest.getAttribute("aria-pressed")).toBe("true");
    const tech = screen.getByRole("button", { name: "Sort by Technical" });
    expect(tech.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(tech);
    expect(screen.getByRole("button", { name: /sort by technical, descending/i })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /sort by technical, descending/i }));
    expect(screen.getByRole("button", { name: /sort by technical, ascending/i })).toBeTruthy();
  });

  it("names each compare checkbox after the candidate", () => {
    mount({ rows });
    expect(screen.getByRole("checkbox", { name: "Compare Ana" })).toBeTruthy();
  });
});
