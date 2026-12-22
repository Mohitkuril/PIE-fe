import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import type { PoolCandidate } from "@pie/api-client";

const mocks = vi.hoisted(() => ({
  features: ["PIE", "HIRE"] as string[],
  list: vi.fn(),
  create: vi.fn(),
  hireRpc: vi.fn(),
}));

vi.mock("@pie/auth", () => ({
  useAuth: () => ({ user: { role: "admin" } }),
  hasFeature: (_u: unknown, code: string) => mocks.features.includes(code),
}));
vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return {
    ...actual,
    hireRpc: mocks.hireRpc,
    candidatePoolApi: { ...actual.candidatePoolApi, list: mocks.list, create: mocks.create },
  };
});

import CandidatePool from "./CandidatePool";

const asha: PoolCandidate = {
  id: 7, full_name: "Asha Rao", email: "asha@example.com", phone: null, source: "MANUAL", current_company: "Acme", skills: null,
  created_at: null,
  screening: {
    count: 1, best_score: 86,
    latest: { analysis_id: 11, resume_id: 3, job_description_id: 5, job_title: "Backend Engineer", score: 86, status: "COMPLETED", recommendation: "Strong Hire", created_at: null },
    history: [],
  },
  hire: [{ hire_candidate_id: "h1", role_id: "r1", role_title: "Data Engineer", stage: "sourced", review_status: "accepted", via: "pipeline" }],
};

function mount(client = new QueryClient({ defaultOptions: { queries: { retry: false } } })) {
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/admin/candidates"]}><CandidatePool /></MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.features = ["PIE", "HIRE"];
  mocks.list.mockResolvedValue({ items: [asha], total: 1, page: 1, page_size: 20 });
  mocks.hireRpc.mockResolvedValue([]);
});

describe("unified candidate pool", () => {
  it("shows the PIE score and the Hire role/status for a pooled candidate", async () => {
    const ui = mount();
    expect(await ui.findByText("Asha Rao")).toBeTruthy();
    expect(ui.getByTestId("pie-score").textContent).toContain("86");
    expect(ui.getByTestId("hire-role-badge").textContent).toContain("Data Engineer");
    expect(ui.getByTestId("send-to-ats")).toBeTruthy();
    expect(ui.getByText("Report")).toBeTruthy();
  });

  it("hides Hire actions without the HIRE feature and PIE columns without PIE", async () => {
    mocks.features = ["PIE"];
    const ui = mount();
    await ui.findByText("Asha Rao");
    expect(ui.queryByTestId("send-to-ats")).toBeNull();
    expect(ui.queryByTestId("hire-role-badge")).toBeNull();
    cleanup();
    mocks.features = ["HIRE"];
    const ui2 = mount();
    await ui2.findByText("Asha Rao");
    expect(ui2.queryByTestId("pie-score")).toBeNull();
    expect(ui2.queryByText("Report")).toBeNull();
    expect(ui2.getByTestId("send-to-ats")).toBeTruthy();
  });

  it("adds a candidate to the common pool", async () => {
    mocks.create.mockResolvedValue({ ...asha, id: 8, full_name: "Ravi Kumar", created: true });
    const client = new QueryClient();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const ui = mount(client);
    await ui.findByText("Asha Rao");
    fireEvent.click(ui.getByTestId("add-candidate"));
    fireEvent.change(await ui.findByLabelText("Full name *"), { target: { value: "Ravi Kumar" } });
    fireEvent.change(ui.getByLabelText("Email"), { target: { value: "ravi@example.com" } });
    fireEvent.submit(ui.getByTestId("add-candidate-form"));
    await waitFor(() => expect(mocks.create).toHaveBeenCalledWith({ full_name: "Ravi Kumar", email: "ravi@example.com" }));
    await waitFor(() => expect(invalidate).toHaveBeenCalledTimes(2));
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["candidate-pool"] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["dashboard-unified"] });
  });

  it("opens the Send to ATS role picker", async () => {
    mocks.hireRpc.mockResolvedValue([{ id: "r2", title: "Platform Engineer", status: "open" }]);
    const ui = mount();
    await ui.findByText("Asha Rao");
    fireEvent.click(ui.getByTestId("send-to-ats"));
    expect(await ui.findByTestId("ats-role-picker")).toBeTruthy();
    await waitFor(() => expect(mocks.hireRpc).toHaveBeenCalledWith("fnListRoles", {}));
  });
});
