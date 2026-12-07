import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { HireProviders } from "./hire-page";

afterEach(cleanup);

describe("HireProviders", () => {
  it("wraps the page in the scoped hire-app styles and nothing else", () => {
    render(
      <HireProviders>
        <p>Hire page</p>
      </HireProviders>,
    );
    const page = screen.getByText("Hire page");
    expect(page.parentElement?.className).toBe("hire-app");
    expect(page.parentElement?.parentElement?.childElementCount).toBe(1);
  });
});
