import { describe, expect, it } from "vitest";
import { hiringPipeline, persistedHiringStages, workspaceCapabilities } from "./ats-workspace";

describe("ATS organisation workflows", () => {
  it("uses the direct hiring pipeline without client or consultancy commercials", () => {
    expect(hiringPipeline("direct_company")).toEqual(["sourced", "submitted", "interview", "hired", "rejected"]);
    expect(workspaceCapabilities("direct_company")).toEqual({ clients: false, commercials: false });
  });
  it("uses consultancy shortlisting and retains client capabilities", () => {
    expect(hiringPipeline("recruitment_consultancy")).toEqual(["sourced", "submitted", "shortlisted", "interview", "hired", "rejected"]);
    expect(workspaceCapabilities("recruitment_consultancy")).toEqual({ clients: true, commercials: true });
  });
  it("does not expose consultancy screens before classification is known", () => {
    expect(workspaceCapabilities(undefined)).toEqual({ clients: false, commercials: false });
  });
  it("preserves offered records and does not send unsupported shortlisted writes", () => {
    expect(persistedHiringStages("recruitment_consultancy")).toContain("offered");
    expect(persistedHiringStages("recruitment_consultancy")).not.toContain("shortlisted");
  });
});