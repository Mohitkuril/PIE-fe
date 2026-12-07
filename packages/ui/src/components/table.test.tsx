import { useState } from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SortableHead, Table, TableBody, TableCell, TableHeader, TableRow } from "./table";
import { nextSort, sortRows, type SortState } from "../lib/sort";

function People() {
  const [sort, setSort] = useState<SortState>(null);
  const rows = sortRows([{ n: "Ravi" }, { n: "Asha" }], sort, (r) => r.n);
  return (
    <Table>
      <TableHeader>
        <TableRow><SortableHead label="Name" sortKey="n" sort={sort} onSort={(k) => setSort((c) => nextSort(c, k))} /></TableRow>
      </TableHeader>
      <TableBody>{rows.map((r) => <TableRow key={r.n}><TableCell>{r.n}</TableCell></TableRow>)}</TableBody>
    </Table>
  );
}

describe("SortableHead", () => {
  it("sorts on click and tells screen readers the direction", () => {
    render(<People />);
    const header = screen.getByRole("columnheader");
    const names = () => screen.getAllByRole("cell").map((c) => c.textContent);
    expect(header.getAttribute("aria-sort")).toBe("none");
    expect(names()).toEqual(["Ravi", "Asha"]);

    fireEvent.click(screen.getByRole("button", { name: /name/i }));
    expect(header.getAttribute("aria-sort")).toBe("ascending");
    expect(names()).toEqual(["Asha", "Ravi"]);

    fireEvent.click(screen.getByRole("button", { name: /name/i }));
    expect(header.getAttribute("aria-sort")).toBe("descending");
    expect(names()).toEqual(["Ravi", "Asha"]);
  });
});
