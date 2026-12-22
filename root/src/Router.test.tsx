import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Router from "./Router";

// Exercise the shell's actual route hierarchy without downloading federated code.
vi.mock("./utils/loadRemotePage", () => ({
  remotePage: (_load: unknown, name: string) => () => <div>{name}</div>,
}));

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

it.each([
  ["/", "WebsiteHome"],
  ["/old", "WebsiteHome"],
  ["/new", "WebsiteHome"],
  ["/new2", "WebsiteHome"],
  ["/hire/candidate-enhancements?phase=B#capability=demo", "CandidateEnhancements"],
])("resolves %s outside the staff workspace", (path, expected) => {
  window.history.replaceState(null, "", path);
  render(<Router />);
  expect(screen.getByText(expected)).toBeTruthy();
});
