import { describe, expect, it } from "vitest";
import { candidateLink } from "./public-url";

describe("assessment invitations", () => {
  it("points invitations at this app's /hire/a/:token page", () => {
    expect(candidateLink("candidate-token")).toBe(`${window.location.origin}/hire/a/candidate-token`);
  });
});
