import { expect, it } from "vitest";
import { parseFilters } from "./filters";

it("serializes paging as numbers even after a URL round trip", () => {
  expect(parseFilters(new URLSearchParams("q=Demo&page=1&size=50&sort=job&direction=asc")))
    .toEqual({ q: "Demo", page: 1, size: 50, sort: "job", direction: "asc" });
  expect(parseFilters(new URLSearchParams("page=-1&size=200&sort=unknown&extra=1")))
    .toEqual({ page: 0, size: 25, sort: "created", direction: "desc" });
  expect(parseFilters(new URLSearchParams("id=demo&page=2")).page).toBe(0);
});
