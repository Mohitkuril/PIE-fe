import { describe, expect, it } from "vitest";
import { candidateLink } from "./public-url";

describe("assessment invitations", () => {
  it("uses the build's public origin or the current origin and encodes the token", () => {
    const configured = import.meta.env.VITE_PUBLIC_ORIGIN?.trim();
    const origin = configured || window.location.origin;
    expect(candidateLink("candidate/token")).toBe(new URL("/hire/a/candidate%2Ftoken", origin).href);
  });
});
