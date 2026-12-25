import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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
  const view = preview("/WebsiteHome");
  await screen.findByText("Hire with", {}, { timeout: 20000 });
  return view;
}
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("renders the home page through the root app's lazy remote page loader", async () => {
  const WebsiteHome = remotePage(() => import("./index"), "WebsiteHome");
  render(
    <ThemeProvider defaultTheme="light">
      <MemoryRouter initialEntries={["/"]}>
        <RemotePage><WebsiteHome /></RemotePage>
      </MemoryRouter>
    </ThemeProvider>,
  );
  expect(await screen.findByText("Hire with", {}, { timeout: 20000 })).toBeVisible();
  expect(screen.queryByRole("alert")).toBeNull();
}, 30000);

it("renders the home page and keeps section links on the page", async () => {
  const view = await mount();
  expect(view.container.querySelector(".piehire-site h1")?.textContent).toBe("Hire with evidence.");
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

it("switches products and checks the enquiry before sending it", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  await mount();
  const plans = within(screen.getByRole("group", {name: "Compare plans"}));
  fireEvent.click(plans.getByRole("radio", {name: /^PIE /}));
  expect(screen.getByRole("link", {name: "Get started with PIE"}).getAttribute("href")).toBe("/login");
  fireEvent.click(screen.getByRole("button", {name: "Send enquiry"}));
  expect(screen.getByText("Add your name")).toBeTruthy();
  expect(screen.getByLabelText("Work email").getAttribute("aria-invalid")).toBe("true");
  expect(fetchMock).not.toHaveBeenCalled();
}, 30000);

it("sends the enquiry to the API and shows a thank-you message", async () => {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ success: true, message: "Thanks", data: { id: 1 } }) });
  vi.stubGlobal("fetch", fetchMock);
  await mount();
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Asha" } });
  fireEvent.change(screen.getByLabelText("Work email"), { target: { value: "asha@acme.com" } });
  fireEvent.change(screen.getByLabelText(/Company/), { target: { value: "Acme" } });
  fireEvent.click(screen.getByRole("button", {name: "Send enquiry"}));
  expect(await screen.findByText(/Thanks, your enquiry was sent/)).toBeTruthy();
  expect(String(fetchMock.mock.calls[0][0]).endsWith("/contact")).toBe(true);
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({ name: "Asha", email: "asha@acme.com", company: "Acme" });
  await waitFor(() => expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe(""));
}, 30000);

it("shows an error when the enquiry cannot be sent", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => null }));
  await mount();
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Asha" } });
  fireEvent.change(screen.getByLabelText("Work email"), { target: { value: "asha@acme.com" } });
  fireEvent.click(screen.getByRole("button", {name: "Send enquiry"}));
  expect(await screen.findByRole("alert")).toHaveTextContent(/Could not send your enquiry/);
  expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("Asha");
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
