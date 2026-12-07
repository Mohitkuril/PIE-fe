import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("@pie/ui", () => ({ PieLogoIcon: () => <span /> }));

import NotFound from "./NotFound";

afterEach(cleanup);

describe("NotFound", () => {
  it("shows the PIE HIRE 404 with the missing path and ways back", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<MemoryRouter initialEntries={["/no/such/page"]}><NotFound /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: "The right talent. The wrong link." })).toBeTruthy();
    expect(screen.getByText("/no/such/page")).toBeTruthy();
    expect(screen.getByRole("link", { name: /back to pie hire ats/i }).getAttribute("href")).toBe("/hire/ats");
    expect(screen.getByRole("button", { name: /go back/i })).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Helpful links" })).toBeTruthy();
    expect(document.title).toBe("404 — Page not found · PIE HIRE");
  });
});
