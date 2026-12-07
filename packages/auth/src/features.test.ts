import { describe, expect, it } from "vitest";
import { canWrite, featuresKnown, hasFeature } from "./features";

const pie = { id: 1, code: "PIE", name: "PIE" };
const hire = { id: 2, code: "HIRE", name: "PIE Hire" };

describe("hasFeature", () => {
  it("is false without a user", () => {
    expect(hasFeature(null, "PIE")).toBe(false);
    expect(hasFeature(undefined, "HIRE")).toBe(false);
  });

  it("lets super_admin through", () => {
    expect(hasFeature({ role: "super_admin", features: [] }, "HIRE")).toBe(true);
  });

  it("falls back to visible when /me has no features field", () => {
    expect(featuresKnown({ role: "admin" })).toBe(false);
    expect(hasFeature({ role: "admin" }, "HIRE")).toBe(true);
  });

  it("checks assigned codes case-insensitively", () => {
    const anita = { role: "admin", features: [pie], feature_ids: [1] };
    expect(featuresKnown(anita)).toBe(true);
    expect(hasFeature(anita, "PIE")).toBe(true);
    expect(hasFeature(anita, "hire")).toBe(false);
    expect(hasFeature({ role: "admin", features: [pie, hire] }, "HIRE")).toBe(true);
    expect(hasFeature({ role: "user", features: [] }, "PIE")).toBe(false);
  });
});

describe("canWrite", () => {
  it("is false without a user", () => {
    expect(canWrite(null)).toBe(false);
    expect(canWrite(undefined)).toBe(false);
  });

  it("prefers the /me permissions.can_write hint", () => {
    expect(canWrite({ originalRole: "VIEWER", permissions: { can_write: true } })).toBe(true);
    expect(canWrite({ originalRole: "ADMIN", permissions: { can_write: false } })).toBe(false);
  });

  it("falls back to the PIE role name when /me has no permissions", () => {
    expect(canWrite({ originalRole: "VIEWER" })).toBe(false);
    expect(canWrite({ originalRole: "ANALYZER" })).toBe(true);
    expect(canWrite({ originalRole: "ADMIN" })).toBe(true);
    expect(canWrite({ originalRole: "SUPER_ADMIN" })).toBe(true);
  });
});
