import { describe, expect, it } from "vitest";
import { filterRows, nextSort, rangeText, sortRows } from "./sort";

const rows = [
  { name: "Ravi", credits: 10 },
  { name: "asha", credits: 2 },
  { name: "", credits: 5 },
  { name: "Meera", credits: 100 },
];
const pick = (r: (typeof rows)[number], key: string) => (key === "name" ? r.name : r.credits);

describe("sort helpers", () => {
  it("cycles a column ascending, descending, then off", () => {
    let s = nextSort(null, "name");
    expect(s).toEqual({ key: "name", dir: "asc" });
    s = nextSort(s, "name");
    expect(s).toEqual({ key: "name", dir: "desc" });
    expect(nextSort(s, "name")).toBeNull();
    expect(nextSort(s, "credits")).toEqual({ key: "credits", dir: "asc" });
  });

  it("sorts text case-insensitively and numbers numerically, blanks last both ways", () => {
    expect(sortRows(rows, { key: "name", dir: "asc" }, pick).map((r) => r.name)).toEqual(["asha", "Meera", "Ravi", ""]);
    expect(sortRows(rows, { key: "name", dir: "desc" }, pick).map((r) => r.name)).toEqual(["Ravi", "Meera", "asha", ""]);
    expect(sortRows(rows, { key: "credits", dir: "asc" }, pick).map((r) => r.credits)).toEqual([2, 5, 10, 100]);
  });

  it("keeps the original order and array when there is no sort", () => {
    expect(sortRows(rows, null, pick)).toBe(rows);
  });

  it("filters on any chosen field", () => {
    expect(filterRows(rows, " MEE ", (r) => [r.name]).map((r) => r.name)).toEqual(["Meera"]);
    expect(filterRows(rows, "", (r) => [r.name])).toBe(rows);
  });

  it("describes the visible range", () => {
    expect(rangeText(1, 20, 42, "candidates")).toBe("Showing 1–20 of 42 candidates");
    expect(rangeText(3, 20, 42)).toBe("Showing 41–42 of 42 results");
    expect(rangeText(1, 20, 0, "admins")).toBe("No admins");
  });
});
