import { describe, expect, it } from "vitest";
import { setupProgress, stageConversion } from "./ats-summary";

describe("ATS Summary real-data calculations", () => {
  it("uses the previous stage for conversion", () => {
    expect(stageConversion(3, 6)).toBe("50%");
    expect(stageConversion(0, 6)).toBe("0%");
    expect(stageConversion(3, 0)).toBe("–");
    expect(stageConversion(3, undefined)).toBe("–");
  });
  it("completes consultancy setup only after clients, submissions and scheduled interviews exist", () => {
    expect(setupProgress(1, 1, 0, true)).toEqual({ done: 2, total: 3, complete: false });
    expect(setupProgress(1, 1, 1, true)).toEqual({ done: 3, total: 3, complete: true });
  });
  it("does not require clients for direct-company setup", () => {
    expect(setupProgress(0, 1, 1, false)).toEqual({ done: 2, total: 2, complete: true });
  });
});