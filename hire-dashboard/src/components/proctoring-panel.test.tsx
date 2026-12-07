import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ProctoringPanel } from "./proctoring-panel";

const mocks = vi.hoisted(() => ({ list: vi.fn(), review: vi.fn(), evidence: vi.fn() }));
vi.mock("@pie/api-client", () => ({
  fnGetObservations: mocks.list,
  fnReviewObservation: mocks.review,
  fnObservationEvidence: mocks.evidence,
}));

const session = {
  id: "s1",
  candidate_name: "Ana",
  title: "Java Developer",
  status: "completed",
  started_at: "2026-12-01T10:00:00Z",
  completed_at: "2026-12-01T10:30:00Z",
  risk: { level: "medium", phone_events: 1, explanation: "One visible phone." },
  events: [
    { id: "e1", kind: "phone", source: "camera", severity: "medium", confidence: null, duration_ms: 4000, observed_at: "2026-12-01T10:10:00Z", detail: "Phone visible", reviewed_at: null, reviewer_comment: "Looked at a phone" },
  ],
};

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><ProctoringPanel token="t" /></QueryClientProvider>);
}

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe("ProctoringPanel", () => {
  it("explains when there are no sessions", async () => {
    mocks.list.mockResolvedValue([]);
    mount();
    expect(await screen.findByText("No assessment sessions yet")).toBeTruthy();
  });

  it("shows the error with a retry that asks again", async () => {
    mocks.list.mockRejectedValueOnce(new Error("Network Error")).mockResolvedValue([]);
    mount();
    expect(await screen.findByText("Couldn't load observations")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /retry/i }));
    expect(await screen.findByText("No assessment sessions yet")).toBeTruthy();
    expect(mocks.list).toHaveBeenCalledTimes(2);
  });

  it("shows risk, and keeps the saved comment when marking reviewed", async () => {
    mocks.list.mockResolvedValue([session]);
    mocks.review.mockResolvedValue({});
    mount();
    expect(await screen.findByText("medium risk")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /mark reviewed/i }));
    await waitFor(() => expect(mocks.review).toHaveBeenCalledOnce());
    expect(mocks.review.mock.calls[0]?.[0]).toEqual({ data: { token: "t", id: "e1", comment: "Looked at a phone" } });
  });
});
