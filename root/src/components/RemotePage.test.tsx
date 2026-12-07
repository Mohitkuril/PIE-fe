import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { RemotePage } from "./RemotePage";

let shouldFail = true;

function FlakyRemote() {
  if (shouldFail) {
    throw new Error("remote failed to load");
  }
  return <div>Remote content loaded</div>;
}

function renderWithShell() {
  return render(
    <MemoryRouter>
      <div data-testid="app-shell">App shell still here</div>
      <RemotePage>
        <FlakyRemote />
      </RemotePage>
    </MemoryRouter>,
  );
}

describe("RemotePage fallback", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    shouldFail = true;
  });

  it("shows a friendly fallback with Retry and a home link without crashing the rest of the app", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    shouldFail = true;
    renderWithShell();

    expect(screen.getByTestId("app-shell")).toHaveTextContent("App shell still here");
    expect(screen.getByRole("alert")).toHaveTextContent("This section could not be loaded");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    const home = screen.getByRole("link", { name: "Back to home" });
    expect(home).toHaveAttribute("href", "/");
    expect(screen.queryByText("Remote content loaded")).not.toBeInTheDocument();
  });

  it("retries the remote after a failure and leaves the rest of the app in place", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    shouldFail = true;
    renderWithShell();

    expect(screen.getByRole("alert")).toBeInTheDocument();

    shouldFail = false;
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(screen.getByText("Remote content loaded")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByTestId("app-shell")).toHaveTextContent("App shell still here");
  });
});
