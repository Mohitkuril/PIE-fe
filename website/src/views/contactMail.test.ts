import { describe, expect, it } from "vitest";
import { CREDIT_TYPE_LABEL, PRODUCT_SCOPE_LABEL, SCOPE_CREDIT_TYPES } from "@pie/api-client";
import { PLAN_OPTIONS } from "./content";
import { enquiryMailto, validate } from "./contact-mail";

describe("contact details", () => {
  it("validates and builds the enquiry mail", () => {
    const form = { name: "Asha", email: "asha@acme.com", company: "Acme", message: "Two Java roles" };
    expect(validate(form)).toEqual({});
    expect(validate({ ...form, email: "nope" })).toEqual({ email: "Add a valid work email" });
    const href = enquiryMailto(form);
    expect(href.startsWith("mailto:hello@piehire.com?subject=")).toBe(true);
    expect(decodeURIComponent(href)).toContain("PieHire enquiry: Acme");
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