import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const mocks = vi.hoisted(() => ({ verify: vi.fn(), resend: vi.fn(), forgot: vi.fn(), verifyForgot: vi.fn(), login: vi.fn() }));
vi.mock("@pie/auth", () => ({ useAuth: () => ({ login: mocks.login }) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock("@pie/api-client", () => ({
  api: { auth: { verifyOTP: mocks.verify, resendOTP: mocks.resend, forgotPassword: mocks.forgot, verifyForgotPasswordOtp: mocks.verifyForgot } },
}));

import { toast } from "sonner";
import VerifyOtp from "./VerifyOtp";
import ForgotPassword from "./ForgotPassword";

const digits = () => screen.getAllByRole("textbox", { name: /^Digit \d of 6$/ }) as HTMLInputElement[];
const type = (code: string) => code.split("").forEach((d, i) => fireEvent.change(digits()[i], { target: { value: d } }));

beforeEach(() => { cleanup(); vi.clearAllMocks(); });

describe("VerifyOtp", () => {
  it("navigates after login without a toast covering workspace controls", async () => {
    mocks.verify.mockResolvedValue({ data: { access_token: "fixture", refresh_token: "fixture", user: { role: "admin" } } });
    render(
      <MemoryRouter initialEntries={[{ pathname: "/verify-otp", state: { email: "a@b.co" } }]}>
        <Routes>
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/admin" element={<button>Next page</button>} />
        </Routes>
      </MemoryRouter>,
    );
    type("123456");
    expect(await screen.findByRole("button", { name: "Next page" })).toBeTruthy();
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("clears the boxes and shows the error after a wrong code", async () => {
    mocks.verify.mockRejectedValue(new Error("Invalid OTP"));
    render(
      <MemoryRouter initialEntries={[{ pathname: "/verify-otp", state: { email: "a@b.co" } }]}>
        <Routes><Route path="/verify-otp" element={<VerifyOtp />} /></Routes>
      </MemoryRouter>,
    );
    type("123456");
    expect(await screen.findByRole("alert")).toBeTruthy();
    await waitFor(() => expect(digits().every((d) => d.value === "")).toBe(true));
    expect(screen.getByRole("button", { name: /Resend OTP in \d+s/ })).toHaveProperty("disabled", true);
  });
});

describe("ForgotPassword", () => {
  it("offers a timed resend on the code step", async () => {
    mocks.forgot.mockResolvedValue({});
    render(<MemoryRouter><ForgotPassword /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "a@b.co" } });
    fireEvent.click(screen.getByRole("button", { name: "Send Verification Code" }));
    const resend = await screen.findByRole("button", { name: /Resend code in \d+s/ });
    expect(resend).toHaveProperty("disabled", true);
    expect(mocks.forgot).toHaveBeenCalledWith({ email: "a@b.co" });
  });
});
