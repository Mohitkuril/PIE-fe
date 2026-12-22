import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { PAGE_FRAME } from "@pie/ui";
import { AppShell } from "./ui-kit";

afterEach(cleanup);

describe("AppShell", () => {
  it("puts the screen title, description and actions in the one shared page header", () => {
    render(
      <MemoryRouter>
        <AppShell subtitle="ATS" title="Hiring integrations" description="Job boards" actions={<button type="button">Settings</button>}>
          <p>Body</p>
        </AppShell>
      </MemoryRouter>,
    );
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["Hiring integrations"]);
    expect(screen.getByText("Job boards")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Settings" })).toBeTruthy();
  });

  it("falls back to the area name and uses the shared page spacing", () => {
    const { container } = render(<MemoryRouter><AppShell subtitle="Recruiter Console"><p>Body</p></AppShell></MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("AI Interviews");
    expect(container.querySelector("[data-hire-shell=content]")).toHaveClass(...PAGE_FRAME.split(" "));
  });

  it("goes back with the header's back link", () => {
    render(
      <MemoryRouter initialEntries={["/hire/ats/clients/1"]}>
        <Routes>
          <Route path="/hire/ats/clients/1" element={<AppShell subtitle="ATS" title="Acme" back={{ label: "Back to recruitment", to: "/hire/ats" }}><p>Client</p></AppShell>} />
          <Route path="/hire/ats" element={<p>ATS home</p>} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Back to recruitment" }));
    expect(screen.getByText("ATS home")).toBeTruthy();
  });
});
