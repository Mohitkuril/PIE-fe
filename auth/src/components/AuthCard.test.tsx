import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthCard } from "./AuthCard";
import { useCountdown } from "./useCountdown";

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("AuthCard", () => {
  it("uses the split layout: PieHire brand panel beside one titled form", () => {
    render(<MemoryRouter><AuthCard title="Login" subtitle="Sign in to your account"><form aria-label="login" /></AuthCard></MemoryRouter>);
    expect(screen.getByTestId("auth-brand").className).toContain("bg-ink");
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["Login"]);
    expect(document.title).toBe("Login · PIE");
  });

  it("keeps the back link working", () => {
    render(
      <MemoryRouter initialEntries={["/forgot-password"]}>
        <Routes>
          <Route path="/forgot-password" element={<AuthCard title="Reset Password" subtitle="x" back={{ label: "Back to Login", to: "/login" }}><p /></AuthCard>} />
          <Route path="/login" element={<p>login screen</p>} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Back to Login" }));
    expect(screen.getByText("login screen")).toBeTruthy();
  });
});

describe("useCountdown", () => {
  it("counts down to zero and restarts", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCountdown(3));
    expect(result.current.left).toBe(3);
    for (let i = 0; i < 3; i++) act(() => { vi.advanceTimersByTime(1000); });
    expect(result.current.left).toBe(0);
    act(() => result.current.restart());
    expect(result.current.left).toBe(3);
  });
});
