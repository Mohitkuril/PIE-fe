import { beforeEach, describe, expect, it, vi } from "vitest";
import { CREDIT_TYPE_LABEL, PRODUCT_SCOPE_LABEL, SCOPE_CREDIT_TYPES } from "@pie/api-client";
import { PLAN_OPTIONS } from "./content";
import { sendEnquiry, validate } from "./contact-mail";

const form = { name: "Asha", email: "asha@acme.com", phone: "", company: "Acme", message: "Two Java roles" };

describe("contact details", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it("validates the enquiry", () => {
    expect(validate(form)).toEqual({});
    expect(validate({ ...form, email: "nope" })).toEqual({ email: "Add a valid work email" });
  });

  it("sends the enquiry to the contact API and leaves out empty optional fields", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ success: true, message: "Thanks", data: { id: 1 } }) });
    vi.stubGlobal("fetch", fetchMock);
    await sendEnquiry({ ...form, name: " Asha " });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url).endsWith("/contact")).toBe(true);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({ name: "Asha", email: "asha@acme.com", company: "Acme", message: "Two Java roles" });
  });

  it("reports the server's reason when the enquiry is rejected", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 429, json: async () => ({ detail: "Too many requests. Please try again later." }) }));
    await expect(sendEnquiry(form)).rejects.toThrow("Too many requests. Please try again later.");
  });
});

describe("plan options", () => {
  it("match the product scopes, labels and credit wallets the app uses", () => {
    expect(PLAN_OPTIONS.map((p) => p.scope)).toEqual(["PIE", "HIRE", "BOTH"]);
    for (const p of PLAN_OPTIONS) {
      expect(p.credits).toEqual(SCOPE_CREDIT_TYPES[p.scope].map((c) => CREDIT_TYPE_LABEL[c]));
      expect(p.label).toBe(PRODUCT_SCOPE_LABEL[p.scope]);
    }
  });
});
