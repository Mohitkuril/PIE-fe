import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "@pie/ui";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { RemotePage } from "../../../root/src/components/RemotePage";
import { remotePage } from "../../../root/src/utils/loadRemotePage";
import { standalonePages } from "../standalone-pages";

function preview(path: string) {
  return render(
    <ThemeProvider defaultTheme="light">
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          {Object.entries(standalonePages).map(([name, Page]) => (
            <Route key={name} path={`/${name}/*`} element={<Page />} />
          ))}
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

async function mount() {
  const view = preview("/new2");
  await screen.findByText("Hire with", {}, { timeout: 20000 });
  return view;
}
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("renders /new2 through the root app's lazy remote page loader", async () => {
  const New2Website = remotePage(() => import("./index"), "new2");
  render(
    <ThemeProvider defaultTheme="light">
      <MemoryRouter initialEntries={["/new2"]}>
        <RemotePage><New2Website /></RemotePage>
      </MemoryRouter>
    </ThemeProvider>,
  );
  expect(await screen.findByText("Hire with", {}, { timeout: 20000 })).toBeVisible();
  expect(screen.queryByRole("alert")).toBeNull();
}, 30000);

it("opens the archived site from the standalone /old route", async () => {
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
  const view = preview("/old");
  await screen.findByText("See the signal.", {}, { timeout: 20000 });
  expect(view.container.querySelector(".old-site-shell")).toBeTruthy();
}, 30000);

it("opens the original PieHire site at /new and keeps its navigation there", () => {
  const view = preview("/new");
  expect(view.container.querySelector("h1")?.textContent).toContain("Evaluate every candidate");
  const anchors = view.container.querySelectorAll('a[href*="#"]');
  expect(anchors.length).toBeGreaterThan(3);
  anchors.forEach(a => expect(a.getAttribute("href")).toMatch(/^#/));
}, 30000);

it("renders the alternate landing page and keeps section links on /new2", async () => {
  const view = await mount();
  expect(view.container.querySelector("h1")?.textContent).toBe("Hire with evidence.");
  const links = view.container.querySelectorAll<HTMLAnchorElement>('a[href*="#"]');
  expect(links.length).toBeGreaterThan(3);
  links.forEach(link => {
    expect(link.getAttribute("href")).toMatch(/^#/);
    expect(document.getElementById(link.hash.slice(1))).toBeTruthy();
  });
  const menu = screen.getByRole("button", {name: "Open menu"});
  fireEvent.click(menu);
  expect(menu.getAttribute("aria-expanded")).toBe("true");
  fireEvent.keyDown(menu, {key: "Escape"});
  expect(menu.getAttribute("aria-expanded")).toBe("false");
}, 30000);

it("lets visitors inspect sample evidence and step through the interview without motion", async () => {
  const view = await mount();
  const dims = within(screen.getByRole("group", {name: "CV dimensions"}));
  expect(dims.getAllByRole("button")).toHaveLength(6);
  fireEvent.click(dims.getByRole("button", {name: "Must-have match"}));
  expect(view.container.querySelector("#ph-evidence")?.textContent).toContain("Playwright");
  const next = screen.getByRole("button", {name: "Next question"});
  fireEvent.click(next);
  expect(screen.getByText("Follow-up")).toBeTruthy();
  fireEvent.click(next);
  expect(screen.getByText("How would you test focus when a dialog closes?")).toBeTruthy();
  expect(next.hasAttribute("disabled")).toBe(true);
  fireEvent.click(screen.getByRole("button", {name: "Previous question"}));
  expect(screen.getByText("Follow-up")).toBeTruthy();
}, 30000);

it("switches products and checks the enquiry before launching email", async () => {
  await mount();
  const plans = within(screen.getByRole("group", {name: "Compare plans"}));
  fireEvent.click(plans.getByRole("radio", {name: /^PIE /}));
  expect(screen.getByRole("link", {name: "Get started with PIE"}).getAttribute("href")).toBe("/login");
  fireEvent.click(screen.getByRole("button", {name: "Draft enquiry"}));
  expect(screen.getByText("Add your name")).toBeTruthy();
  expect(screen.getByLabelText("Work email").getAttribute("aria-invalid")).toBe("true");
}, 30000);

it("switches product previews and searches the sample pool", async () => {
  await mount();
  const click = (name:string) => fireEvent.click(screen.getByRole("button",{name}));
  click("Compare candidates");
  expect(screen.getByText(/Noah Reed · 78/)).toBeTruthy();
  click("Coding round");
  click("Run sample tests");
  expect(screen.getByText(/How does a Set/)).toBeTruthy();
  click("Talent pool");
  fireEvent.change(screen.getByLabelText("Search sample candidates"),{target:{value:"Vue"}});
  expect(screen.getByText("Noah Reed")).toBeTruthy();
  expect(screen.getByText("Vue, JavaScript")).toBeTruthy();
  expect(screen.queryByText("Riya Das")).toBeNull();
}, 30000);
