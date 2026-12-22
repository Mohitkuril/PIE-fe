import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useAuth } from "@pie/auth";
import { useQuery } from "@tanstack/react-query";
import App from "./App";

const state = vi.hoisted(() => ({ seen: [] as string[] }));

vi.mock("./Router", () => ({
  default: function TestRoutes() {
    const { user, login, logout } = useAuth();
    const result = useQuery({
      queryKey: ["dashboard-unified"],
      enabled: !!user,
      queryFn: async () => user?.name ?? "",
    });
    if (user && result.data) state.seen.push(user.name + "/" + result.data);
    if (user) return <button onClick={logout}>Exit {result.data}</button>;
    return <>{["A", "B"].map(name => (
      <button key={name} onClick={() => login({
        id: name, company_id: name, name, email: name + "@example.test", role: "admin",
      }, "access-" + name, "refresh-" + name)}>Enter {name}</button>
    ))}</>;
  },
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});

it("switches accounts in the shell without rendering a previous tenant's dashboard", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ authenticated: true, via: "cookie" }))));
  render(<App />);
  fireEvent.click(screen.getByText("Enter A"));
  const exit = await screen.findByText("Exit A");
  localStorage.setItem("plutus_session", "stale");
  fireEvent.click(exit);
  await waitFor(() => expect(localStorage.getItem("plutus_session")).toBeNull());
  fireEvent.click(await screen.findByText("Enter B"));
  await screen.findByText("Exit B");
  expect(state.seen).not.toContain("B/A");
});
