import { describe, expect, it } from "vitest";
import { hireNavItems } from "./hireNav";

describe("PIE HIRE sidebar items", () => {
  it("lists the full Hire workspace in order", () => {
    expect(hireNavItems.map((i) => [i.title, i.path])).toEqual([
      ["Hire Dashboard", "/hire/dashboard"],
      ["ATS", "/hire/ats"],
      ["Intelligence", "/hire/ats/intelligence"],
      ["Integrations", "/hire/ats/integrations"],
      ["C2H", "/hire/c2h"],
      ["Enhancements", "/hire/enhancements"],
      ["Candidate Enhancements", "/hire/candidate-enhancements"],
      ["Enhancement API", "/hire/enhancement-api"],
      ["Hire Admin", "/hire/admin"],
    ]);
  });
});
