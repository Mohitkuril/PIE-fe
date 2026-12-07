import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mocks = vi.hoisted(() => ({ analytics: vi.fn() }));

vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return { ...actual, superAdminApi: { ...actual.superAdminApi, getAnalytics: mocks.analytics } };
});

import AnalyticsPage from "./Analytics";

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><AnalyticsPage /></QueryClientProvider>);
}

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

describe("Super-admin Analytics (real API data)", () => {
  beforeEach(() => {
    cleanup();
    mocks.analytics.mockReset();
  });

  it("shows empty states, not sample numbers, when the platform has no data", async () => {
    mocks.analytics.mockResolvedValue({ data: {
      monthly_revenue: months.map((month) => ({ month, revenue: 0 })),
      user_growth: months.map((month) => ({ month, users: 0 })),
      cv_analyses_trend: months.map((month) => ({ month, analyses: 0 })),
      platform_performance: [],
    } });
    mount();
    expect((await screen.findAllByText("No data for the last 6 months yet.")).length).toBe(3);
    expect(screen.getByText("No platform data yet.")).toBeTruthy();
    expect(screen.queryByText("Uptime")).toBeNull();
  });

  it("renders platform performance computed by the API", async () => {
    mocks.analytics.mockResolvedValue({ data: {
      monthly_revenue: [], user_growth: [], cv_analyses_trend: [],
      platform_performance: [{ name: "CV Processing Success", value: 75, unit: "%" }],
    } });
    mount();
    expect(await screen.findByText("CV Processing Success")).toBeTruthy();
    expect(screen.getByText("75%")).toBeTruthy();
  });

  it("shows the error state when the API fails", async () => {
    mocks.analytics.mockRejectedValue(new Error("boom"));
    mount();
    expect(await screen.findByText("Couldn't load analytics")).toBeTruthy();
  });
});
