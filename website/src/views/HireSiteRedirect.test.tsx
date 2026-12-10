import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import HireSiteRedirect from "./HireSiteRedirect";

function Where() {
  const { pathname, hash } = useLocation();
  return <p data-testid="where">{pathname + hash}</p>;
}

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/hire/site/*" element={<HireSiteRedirect />} />
        <Route path="/" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );
  return screen.getByTestId("where").textContent;
}

afterEach(cleanup);

describe("old /hire/site URLs", () => {
  it.each([
    ["/hire/site", "/#hire"],
    ["/hire/site/", "/#hire"],
    ["/hire/site/platform", "/#hire-platform"],
    ["/hire/site/integrity", "/#hire-integrity"],
    ["/hire/site/access-layers", "/#hire-access"],
    ["/hire/site/contact", "/#contact"],
    ["/hire/site/anything-else", "/#hire"],
  ])("%s goes to %s", (from, to) => {
    expect(open(from)).toBe(to);
  });
});
