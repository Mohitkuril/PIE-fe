import { describe, expect, it } from "vitest";
import { buildCompareUrl, parseComparePreselect } from "./candidates";

describe("compare preselect", () => {
  it("round-trips analysis ids and JD", () => {
    const url = buildCompareUrl("/admin", [12, 7], 3);
    expect(url).toBe("/admin/compare?jd=3&analysis_ids=12%2C7");
    expect(parseComparePreselect(url.split("?")[1])).toEqual({ jdId: "3", analysisIds: ["12", "7"] });
  });

  it("drops junk, duplicates and caps at the max", () => {
    expect(parseComparePreselect("?jd=x&analysis_ids=1,1,a,2,3,4,5")).toEqual({ jdId: "", analysisIds: ["1", "2", "3", "4"] });
    expect(buildCompareUrl("/user", [])).toBe("/user/compare");
  });
});
