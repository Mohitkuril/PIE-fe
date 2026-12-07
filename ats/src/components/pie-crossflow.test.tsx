import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";

const mocks = vi.hoisted(() => ({ features: ["PIE", "HIRE"] as string[], compare: vi.fn(), navigate: vi.fn() }));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...actual, useNavigate: () => mocks.navigate };
});
vi.mock("@pie/auth", () => ({
  useAuth: () => ({ user: { role: "admin" } }),
  hasFeature: (_u: unknown, code: string) => mocks.features.includes(code),
}));
vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return { ...actual, candidatePoolApi: { ...actual.candidatePoolApi, compareFromAts: mocks.compare } };
});

import { CompareInPieButton, PieScoreBadge } from "./pie-crossflow";

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.features = ["PIE", "HIRE"];
});

describe("PIE cross-flow on ATS", () => {
  it("renders the PIE screening score badge only when screened", () => {
    const ui = render(<PieScoreBadge screening={{ analysis_id: 1, resume_id: 1, job_description_id: 2, job_title: "BE", score: 82, status: "COMPLETED", recommendation: null, created_at: null, source: "pool" }} />);
    expect(ui.getByTestId("pie-score-badge").textContent).toBe("PIE 82");
    cleanup();
    expect(render(<PieScoreBadge screening={null} />).queryByTestId("pie-score-badge")).toBeNull();
  });

  it("is hidden without the PIE feature", () => {
    mocks.features = ["HIRE"];
    expect(render(<CompareInPieButton roleId="r1" />).queryByTestId("compare-in-pie")).toBeNull();
  });

  it("opens PIE Compare with the shortlisted analyses pre-selected", async () => {
    mocks.compare.mockResolvedValue({ role_id: "r1", role_title: "DE", job_description_id: 5, analysis_ids: [9, 4], candidates: [], max: 4 });
    const ui = render(<CompareInPieButton roleId="r1" />);
    fireEvent.click(ui.getByTestId("compare-in-pie"));
    await waitFor(() => expect(mocks.navigate).toHaveBeenCalledWith("/admin/compare?jd=5&analysis_ids=9%2C4"));
    expect(mocks.compare).toHaveBeenCalledWith("r1", { candidateIds: undefined, shortlistedOnly: true });
  });

  it("falls back to the whole role and refuses with fewer than 2 screenings", async () => {
    mocks.compare.mockResolvedValue({ role_id: "r1", role_title: "DE", job_description_id: 5, analysis_ids: [9], candidates: [], max: 4 });
    const ui = render(<CompareInPieButton roleId="r1" />);
    fireEvent.click(ui.getByTestId("compare-in-pie"));
    await waitFor(() => expect(mocks.compare).toHaveBeenCalledTimes(2));
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
});
