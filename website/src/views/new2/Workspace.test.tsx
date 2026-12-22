import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { defaults, Views } from "./previewContext";
import { Workspace } from "./Workspace";

function WorkspacePreview() {
  const [selected, setSelected] = useState(defaults);
  return (
    <Views.Provider value={{
      selected,
      select: (group, index) => setSelected(prev => ({ ...prev, [group]: index })),
    }}>
      <Workspace />
    </Views.Provider>
  );
}

const button = (name: string) => screen.getByRole("button", { name });
const click = (name: string) => fireEvent.click(button(name));
const search = () => screen.getByLabelText("Search sample candidates");

afterEach(cleanup);

it("returns to the first page when the last sourced candidate on page two moves stage", () => {
  render(<WorkspacePreview />);
  click("View Sourced candidates");
  expect(search()).toHaveValue("Sourced");
  expect(screen.getByText("1–4 of 5 candidates")).toBeVisible();
  click("Next candidates");
  fireEvent.click(screen.getByRole("button", { name: /Priya Bose/ }));
  click("Move to Submitted");
  click("Talent pool");
  expect(search()).toHaveValue("Sourced");
  expect(screen.getByText("1–4 of 4 candidates")).toBeVisible();
  expect(screen.getByText(/Noah Reed/)).toBeVisible();
  expect(screen.queryByText(/Priya Bose/)).toBeNull();
});

it("keeps Mira's stage across views until the demo is reset", () => {
  render(<WorkspacePreview />);
  expect(screen.getByText(/Mira Shah/)).toBeVisible();
  click("Pipeline");
  expect(screen.getAllByText(/Mira Shah/).length).toBeGreaterThan(0);
  click("Move to Offered");
  click("Team access");
  click("Pipeline");
  expect(button("Move to Hired")).toBeEnabled();
  click("Reset demo");
  click("Pipeline");
  expect(button("Move to Offered")).toBeEnabled();
});

it("previews a client submission and preserves the talent search across views", () => {
  render(<WorkspacePreview />);
  click("Client portal");
  click("Submit sample CV");
  expect(screen.getByText(/Submitted for recruiter review/)).toBeVisible();
  click("Talent pool");
  fireEvent.change(search(), { target: { value: "Vue" } });
  expect(screen.getByText(/Noah Reed/)).toBeVisible();
  expect(screen.queryByText(/Mira Shah/)).toBeNull();
  click("Dashboard");
  click("Talent pool");
  expect(search()).toHaveValue("Vue");

  fireEvent.change(search(), { target: { value: "no-such-candidate" } });
  expect(screen.queryByText(/Noah Reed/)).toBeNull();
  click("Clear search");
  expect(search()).toHaveValue("");
  expect(screen.getByText(/Mira Shah/)).toBeVisible();
});
