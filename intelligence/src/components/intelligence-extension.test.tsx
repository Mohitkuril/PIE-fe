import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { IntelligenceExtension } from "./intelligence-extension";
import { EnhancementLink } from "./bh-links";

const { settings, list } = vi.hoisted(() => ({ settings: vi.fn(), list: vi.fn() }));
vi.mock("@pie/api-client", () => ({ fnBhSettings: settings, fnBhList: list, fnBhCandidate: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it("shares the settings request and only reads advisory evidence when phase B is enabled", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  settings.mockResolvedValue({ switches: { C: true } });
  list.mockResolvedValue({ rows: [{ id: "one", kind: "followup", payload: {} }] });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <IntelligenceExtension token="session" application="selected" />
        <EnhancementLink token="session" application="selected" />
      </MemoryRouter>
    </QueryClientProvider>
  );
  await screen.findByText("Enhancements");
  expect(settings).toHaveBeenCalledTimes(1);
  expect(list).not.toHaveBeenCalled();
  client.setQueryData(["bh-settings", "session"], { switches: { B: true } });
  await screen.findByText("Optional follow-up");
  expect(list).toHaveBeenCalledTimes(1);
  expect(list).toHaveBeenCalledWith({ data: expect.objectContaining({ phase: "B", application: "selected" }) });
  client.setQueryData(["bh-settings", "session"], { switches: {} });
  await waitFor(() => expect(screen.queryByText("Optional follow-up")).toBeNull());
  client.clear();
});
