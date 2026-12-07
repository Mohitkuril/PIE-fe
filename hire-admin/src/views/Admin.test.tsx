import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import AdminConsole from "./Admin";

const mocks = vi.hoisted(() => ({ analytics: vi.fn(), orgs: vi.fn(), config: vi.fn(), accuracy: vi.fn() }));
vi.mock("@pie/hire/utils/session-client", () => ({
  readSession: () => ({ token: "t", user: { id: "u", email: "a@b.c", full_name: "Admin", role: "super_admin" } }),
}));
vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return {
    ...actual,
    fnPlatformAnalytics: mocks.analytics,
    fnListOrganizations: mocks.orgs,
    fnGetPlatformConfig: mocks.config,
    fnForensicsAccuracy: mocks.accuracy,
  };
});

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter><AdminConsole /></MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Hire admin console", () => {
  it("shows an error with retry when the platform numbers fail", async () => {
    mocks.analytics.mockRejectedValueOnce(new Error("Network Error")).mockResolvedValue({
      totals: { recruiters: 2, managers: 1, interviews: 3, attempts: 4, completed: 2, flagged: 1 },
      averages: { technical: 70, communication: 65, confidence: 60, authenticity: 80, offerDrop: 20 },
      recommendationSplit: [], modeSplit: [], roleSplit: [],
    });
    mocks.orgs.mockResolvedValue([]);
    mocks.config.mockRejectedValue(new Error("config down"));
    mocks.accuracy.mockResolvedValue({ window_days: 90, signals: [] });
    mount();
    expect(await screen.findByText("Couldn't load platform numbers")).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: /retry/i })[0]!);
    expect(await screen.findByText("Authenticity flags")).toBeTruthy();
  });

  it("explains an empty workspace list and a threshold load failure", async () => {
    mocks.analytics.mockResolvedValue({
      totals: { recruiters: 0, managers: 0, interviews: 0, attempts: 0, completed: 0, flagged: 0 },
      averages: { technical: 0, communication: 0, confidence: 0, authenticity: 0, offerDrop: 0 },
      recommendationSplit: [], modeSplit: [], roleSplit: [],
    });
    mocks.orgs.mockResolvedValue([]);
    mocks.config.mockRejectedValue(new Error("config down"));
    mocks.accuracy.mockResolvedValue({ window_days: 90, signals: [] });
    mount();
    expect(await screen.findByText("No workspaces yet")).toBeTruthy();
    expect(await screen.findByText("Couldn't load the current thresholds")).toBeTruthy();
  });
});
