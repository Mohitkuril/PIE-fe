import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const mocks = vi.hoisted(() => ({ role: vi.fn(), apply: vi.fn() }));
vi.mock("@pie/api-client", () => ({ fnPublicRole: mocks.role, fnApplyToRole: mocks.apply }));

import ApplyPage from "./Apply";

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/hire/apply/r1"]}><Routes><Route path="/hire/apply/:roleId" element={<ApplyPage />} /></Routes></MemoryRouter>
    </QueryClientProvider>,
  );
}

const role = { title: "Java Developer", company: "Acme", location: "Pune", exp_min: 3, exp_max: 6, skills: "Java, SQL", jd_text: "Build services.", open: true };

beforeEach(() => { cleanup(); vi.clearAllMocks(); });

describe("Public apply page", () => {
  it("validates name and email before sending, then shows the success state", async () => {
    mocks.role.mockResolvedValue(role);
    mocks.apply.mockResolvedValue({ already: false });
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Submit application" }));
    expect(screen.getByText("Full name is required")).toBeTruthy();
    expect(screen.getByText("Email is required")).toBeTruthy();
    expect(mocks.apply).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText(/Full name/), { target: { value: "Asha Rao" } });
    fireEvent.change(screen.getByLabelText(/^Email/), { target: { value: "asha@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit application" }));
    expect(await screen.findByText("Application sent")).toBeTruthy();
    expect(mocks.apply.mock.calls[0][0].data).toMatchObject({ role_id: "r1", full_name: "Asha Rao", email: "asha@example.com" });
  });

  it("tells a load failure apart from an invalid link", async () => {
    mocks.role.mockRejectedValue(new Error("offline"));
    mount();
    expect(await screen.findByText("Couldn't load this job")).toBeTruthy();
    expect(screen.queryByText("This job link is not valid.")).toBeNull();
  });
});
