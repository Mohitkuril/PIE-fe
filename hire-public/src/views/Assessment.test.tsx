import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import CandidateAssessment from "./Assessment";

const mocks = vi.hoisted(() => ({ brief: vi.fn() }));
vi.mock("@pie/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@pie/api-client")>();
  return { ...actual, fnGetCandidateBrief: mocks.brief };
});

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/hire/a/tok"]}>
        <Routes><Route path="/hire/a/:linkToken" element={<CandidateAssessment />} /></Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Candidate assessment intake", () => {
  it("explains a link that cannot be opened and lets the candidate retry", async () => {
    mocks.brief.mockRejectedValue(new Error("This assessment link has expired."));
    mount();
    // The page retries twice, 1.5 s apart, before it gives up.
    expect(await screen.findByText("We couldn't open this assessment", {}, { timeout: 8000 })).toBeTruthy();
    expect(screen.getByText(/link has expired/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: /try again/i })).toBeTruthy();
  }, 15000);

  it("shows step progress, says what is missing, and enables Continue when details are valid", async () => {
    mocks.brief.mockResolvedValue({
      interview: { title: "Java Developer", question_count: 5, duration_min: 30, domain: "technology", engine_settings: {} },
      job: null,
      skill_list: [],
    });
    mount();
    expect(await screen.findByRole("heading", { name: "Java Developer" })).toBeTruthy();
    expect(screen.getByText("Step 1 of 4: Your details")).toBeTruthy();
    expect(screen.getByRole("button", { name: /step 1: your details/i }).getAttribute("aria-current")).toBe("step");
    const next = screen.getByRole("button", { name: "Continue" }) as HTMLButtonElement;
    expect(next.disabled).toBe(true);
    expect(screen.getByText(/valid email and a phone number to continue/i)).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Ana Rao" } });
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "nope" } });
    expect(screen.getByText(/enter a valid email/i)).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/^email/i), { target: { value: "ana@example.com" } });
    fireEvent.change(screen.getByLabelText(/^phone/i), { target: { value: "9999999999" } });
    expect((screen.getByRole("button", { name: "Continue" }) as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText("Step 2 of 4: Screening")).toBeTruthy();
    expect(screen.getByText(/current ctc, expected ctc and notice period are required/i)).toBeTruthy();
  });
});
