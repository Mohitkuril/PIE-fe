import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CREDIT_TYPE_LABEL, PRODUCT_SCOPE_LABEL, SCOPE_CREDIT_TYPES } from "@pie/api-client";
import { ThemeProvider } from "@pie/ui";
import Home from "./Home";
import { DIMENSIONS, HIRE_FLOW, PLAN_OPTIONS } from "./content";
import { enquiryMailto, validate } from "./contact-mail";

function mount(path = "/") {
  return render(
    <ThemeProvider defaultTheme="light">
      <MemoryRouter initialEntries={[path]}><Home /></MemoryRouter>
    </ThemeProvider>,
  );
}

beforeEach(() => { Element.prototype.scrollIntoView = vi.fn(); });
afterEach(() => { cleanup(); localStorage.clear(); document.documentElement.className = ""; });

describe("PieHire home page", () => {
  it("is one site: one brand, one h1, one header and one footer", () => {
    const { container } = mount();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 }).textContent?.replace(/\s+/g, " ").trim()).toBe("Evaluate every candidate and interview them, with the evidence attached.");
    expect(screen.getAllByRole("banner")).toHaveLength(1);
    expect(screen.getAllByRole("contentinfo")).toHaveLength(1);
    expect(screen.getAllByRole("link", { name: "PieHire home" }).length).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/PIE Hire|hello@plutussolutions/);
    expect(screen.getByRole("link", { name: "Skip to content" }).getAttribute("href")).toBe("#site-main");
  });

  it("lists the sections in order, each with the anchor the nav points to", () => {
    const { container } = mount();
    const ids = [...container.querySelectorAll("main section[id]")].map((s) => s.id);
    expect(ids).toEqual([
      "about", "pie", "pie-steps", "pie-dimensions", "pie-teams",
      "hire", "hire-flow", "hire-platform", "hire-integrity", "hire-access",
      "together", "plans", "contact",
    ]);
    const nav = within(screen.getByRole("navigation", { name: "Main" }));
    for (const a of nav.getAllByRole("link")) expect(ids.map(id => "#" + id)).toContain(a.getAttribute("href"));
  });

  it("shows only real counts: no percentages, multipliers, prices or sample people", () => {
    const { container } = mount();
    const text = container.textContent ?? "";
    expect(text).not.toMatch(/\d+(\.\d+)?\s?%|\d(\.\d)?x faster|lorem|[$₹€]\s?\d|per month/i);
    expect(screen.getByText("Dimensions per CV").parentElement?.textContent).toContain(String(DIMENSIONS.length));
  });

  it("offers PIE, Hire and PieHire, each leading to /login", () => {
    mount();
    const plans = screen.getByRole("region", { name: "PIE, Hire, or PieHire." });
    const links = within(plans).getAllByRole("link", { name: /Get started with/ });
    expect(links.map((l) => l.textContent?.trim())).toEqual(["Get started with PIE", "Get started with Hire", "Get started with PieHire"]);
    expect(links.every((l) => l.getAttribute("href") === "/login")).toBe(true);
  });

  it("shows the four Hire flow steps as a numbered list", () => {
    const { container } = mount();
    const steps = container.querySelectorAll("#hire-flow ol > li");
    expect(steps).toHaveLength(HIRE_FLOW.length);
    expect(steps[0]!.textContent).toContain(HIRE_FLOW[0]!.title);
  });

  it("switches dimensions by click and keyboard", () => {
    mount();
    const tabs = within(screen.getByRole("tablist", { name: "Six dimensions" })).getAllByRole("tab");
    expect(tabs).toHaveLength(DIMENSIONS.length);
    fireEvent.click(tabs[3]);
    expect(screen.getAllByRole("tabpanel")[0].textContent).toContain(DIMENSIONS[3].name);
    fireEvent.keyDown(tabs[3], { key: "End" });
    expect(tabs[5].getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(tabs[5], { key: "ArrowDown" });
    expect(tabs[0].getAttribute("aria-selected")).toBe("true");
  });

  it("scrolls to the section named in the URL hash", () => {
    mount("/#hire-integrity");
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("shows the permissions matrix for Admin and Recruiter only", () => {
    const { container } = mount();
    const table = screen.getByRole("table", { name: "Capabilities by access layer" });
    expect(within(table).getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Capability", "Admin", "Recruiter"]);
    expect(within(table).getAllByRole("rowheader").map((h) => h.textContent)).toEqual([
      "Create assessments and share candidate links",
      "View own candidates' reports",
      "View the whole organisation's reports",
      "Provision and suspend recruiters",
    ]);
    const access = container.querySelector("#hire-access")!;
    expect(access.textContent).toContain("Two layers. One org boundary. No accidental visibility.");
    expect(access.textContent).not.toMatch(/super[ -]?user|three layers/i);
  });

  it("toggles dark mode through the shared theme key", () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Switch to dark theme" }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("vite-ui-theme")).toBe("dark");
  });

  it("opens and closes the mobile menu", () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    const nav = screen.getByRole("navigation", { name: "Mobile" });
    fireEvent.click(within(nav).getByRole("link", { name: "Plans" }));
    expect(screen.queryByRole("navigation", { name: "Mobile" })).toBeNull();
  });

  it("contact form shows inline errors before opening mail", () => {
    mount();
    fireEvent.click(screen.getByRole("button", { name: /Send enquiry/ }));
    expect(screen.getByText("Add your name")).toBeTruthy();
    expect(screen.getByLabelText(/Work email/).getAttribute("aria-invalid")).toBe("true");
  });
});

describe("contact details", () => {
  it("uses hello@piehire.com everywhere", () => {
    mount();
    const mails = screen.getAllByRole("link").map((a) => a.getAttribute("href")).filter((h) => h?.startsWith("mailto:"));
    expect(mails.length).toBeGreaterThan(1);
    expect(new Set(mails)).toEqual(new Set(["mailto:hello@piehire.com"]));
  });

  it("validates and builds the enquiry mail", () => {
    const form = { name: "Asha", email: "asha@acme.com", company: "Acme", message: "Two Java roles" };
    expect(validate(form)).toEqual({});
    expect(validate({ ...form, email: "nope" })).toEqual({ email: "Add a valid work email" });
    const href = enquiryMailto(form);
    expect(href.startsWith("mailto:hello@piehire.com?subject=")).toBe(true);
    expect(decodeURIComponent(href)).toContain("PieHire enquiry: Acme");
  });
});

describe("plan options", () => {
  it("match the product scopes, labels and credit wallets the app uses", () => {
    expect(PLAN_OPTIONS.map((p) => p.scope)).toEqual(["PIE", "HIRE", "BOTH"]);
    for (const p of PLAN_OPTIONS) {
      expect(p.credits).toEqual(SCOPE_CREDIT_TYPES[p.scope].map((c) => CREDIT_TYPE_LABEL[c]));
      expect(p.label).toBe(PRODUCT_SCOPE_LABEL[p.scope]);
    }
  });
});
