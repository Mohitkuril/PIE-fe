import { afterEach, describe, expect, it, vi } from "vitest";
import { apiErrorMessage, jsonRequest, requestJson } from "./http";

describe("apiErrorMessage", () => {
  it("prefers the server's reason in every shape the API sends", () => {
    expect(apiErrorMessage({ detail: "Job not found" }, "x")).toBe("Job not found");
    expect(apiErrorMessage({ detail: { code: "feature_not_enabled", message: "Enable PIE first" } }, "x")).toBe("Enable PIE first");
    expect(apiErrorMessage({ detail: [{ msg: "field required" }] }, "x")).toBe("field required");
    expect(apiErrorMessage({ message: "Invalid plan" }, "x")).toBe("Invalid plan");
    expect(apiErrorMessage(null, "Failed (500)")).toBe("Failed (500)");
  });
});

describe("requestJson", () => {
  afterEach(() => vi.unstubAllGlobals());

  const stub = (status: number, body: unknown) =>
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })));

  it("returns the parsed body on success", async () => {
    stub(200, { success: true, data: { id: 1 } });
    await expect(requestJson("/api/v1/x", { method: "GET" }, "Failed")).resolves.toEqual({ success: true, data: { id: 1 } });
  });

  it("throws the server detail with a non-2xx status", async () => {
    stub(404, { detail: "Job not found" });
    await expect(requestJson("/api/v1/x", { method: "GET" }, "Failed")).rejects.toThrow("Job not found");
  });

  it("treats success:false as a failure and falls back to the status", async () => {
    stub(200, { success: false });
    await expect(requestJson("/api/v1/x", { method: "GET" }, "Failed to load")).rejects.toThrow("Failed to load (200)");
  });

  it("builds JSON request options", () => {
    expect(jsonRequest("POST", { a: 1 })).toEqual({ method: "POST", headers: { "Content-Type": "application/json" }, body: '{"a":1}' });
  });
});
