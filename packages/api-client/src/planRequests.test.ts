import { afterEach, describe, expect, it, vi } from "vitest";
import { planRequestsApi } from "./planRequests";

afterEach(() => vi.unstubAllGlobals());

function stub(status: number, body: unknown) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("planRequestsApi", () => {
  it("posts the plan id to /subscriptions/request", async () => {
    const fetchMock = stub(200, { success: true, message: "ok", data: { request: { company_id: 1, plan_id: 7 }, already_requested: false, notified: 1 } });
    const res = await planRequestsApi.request(7);
    expect(res.data.already_requested).toBe(false);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/subscriptions\/request$/);
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ plan_id: 7 });
  });

  it("throws the server's reason when the request is refused", async () => {
    stub(400, { detail: "Your company is already on this plan." });
    await expect(planRequestsApi.request(7)).rejects.toThrow("Your company is already on this plan.");
  });

  it("reads the pending request and the Super Admin list", async () => {
    const fetchMock = stub(200, { success: true, data: null });
    await expect(planRequestsApi.getMine()).resolves.toEqual({ success: true, data: null });
    expect((fetchMock.mock.calls[0] as unknown as [string])[0]).toMatch(/\/subscriptions\/request$/);
    const list = stub(200, { success: true, data: { items: [], total: 0 } });
    await planRequestsApi.listPending();
    expect((list.mock.calls[0] as unknown as [string])[0]).toMatch(/\/subscriptions\/requests$/);
  });
});
