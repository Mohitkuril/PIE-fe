import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { emptyAtsDashboard } from "@pie/api-client/hire";

const mocks = vi.hoisted(() => ({ dashboard: vi.fn() }));
vi.mock("@pie/api-client", () => ({ fnAtsDashboard: mocks.dashboard }));

import { AtsDashboard } from "./ats-dashboard";

function mount(onTab = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter><AtsDashboard token="t" model="direct_company" onTab={onTab} candidates={[]} roles={[]} scheduledCount={0} /></MemoryRouter>
    </QueryClientProvider>,
  );
  return onTab;
}

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ATS summary", () => {
  it("leads with a navy pipeline panel and a number strip of real stage counts", async () => {
    const d = emptyAtsDashboard("admin");
    d.totals.candidates = 7;
    d.totals.open_roles = 2;
    d.stageCounts = { ...d.stageCounts, sourced: 4, interview: 2, hired: 1 };
    mocks.dashboard.mockResolvedValue(d);
    const onTab = mount();
    expect(await screen.findByText("7 candidates · 2 open roles")).toBeTruthy();
    const strip = within(screen.getByTestId("ats-stage-strip"));
    expect(strip.getByText("Sourced").parentElement?.textContent).toContain("4");
    expect(strip.getByText("Hired").parentElement?.textContent).toContain("1");
    fireEvent.click(strip.getByText("Interview"));
    expect(onTab).toHaveBeenCalledWith("candidates");
  });

  it("shows an error with retry instead of zeros when the summary fails", async () => {
    mocks.dashboard.mockRejectedValue(new Error("down"));
    mount();
    expect(await screen.findByText("Couldn't load your summary")).toBeTruthy();
    expect(screen.queryByTestId("ats-stage-strip")).toBeNull();
  });
});
