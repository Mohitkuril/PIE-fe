import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Field, FormError } from "./field";
import { Input } from "./input";

describe("Field", () => {
  it("labels the control and links the hint", () => {
    render(<Field id="email" label="Email" hint="We never share it" required><Input /></Field>);
    const input = screen.getByLabelText(/Email/);
    expect(input).toHaveAttribute("id", "email");
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).toHaveAttribute("aria-describedby", "email-hint");
  });

  it("marks the control invalid and announces the error with the hint", () => {
    render(<Field id="email" label="Email" hint="Work email" error="Email is required"><Input /></Field>);
    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "email-hint email-error");
    expect(document.getElementById("email-error")).toHaveTextContent("Email is required");
  });
});

describe("FormError", () => {
  it("renders nothing without a message", () => {
    const { container } = render(<FormError />);
    expect(container).toBeEmptyDOMElement();
  });

  it("announces a message as an alert", () => {
    render(<FormError>Invalid credentials</FormError>);
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid credentials");
  });
});
