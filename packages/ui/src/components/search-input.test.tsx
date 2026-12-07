import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SearchInput } from "./search-input";

describe("SearchInput", () => {
  it("is labelled, reports typing, and clears with the button or Escape", () => {
    const onChange = vi.fn();
    const { rerender } = render(<SearchInput value="" onChange={onChange} label="Search people" />);
    const box = screen.getByRole("searchbox", { name: "Search people" });
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
    fireEvent.change(box, { target: { value: "asha" } });
    expect(onChange).toHaveBeenLastCalledWith("asha");

    rerender(<SearchInput value="asha" onChange={onChange} label="Search people" />);
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(onChange).toHaveBeenLastCalledWith("");
    onChange.mockClear();
    fireEvent.keyDown(box, { key: "Escape" });
    expect(onChange).toHaveBeenCalledWith("");
  });
});
