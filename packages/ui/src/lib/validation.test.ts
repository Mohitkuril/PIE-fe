import { describe, expect, it } from "vitest";
import { collectErrors, emailError, focusFirstError, minLengthError, numberError, requiredError, urlError } from "./validation";

describe("form validators", () => {
  it("requiredError treats blank and whitespace as missing", () => {
    expect(requiredError("", "Name")).toBe("Name is required");
    expect(requiredError("   ", "Name")).toBe("Name is required");
    expect(requiredError("Asha", "Name")).toBeNull();
  });

  it("emailError explains a malformed address", () => {
    expect(emailError("")).toBe("Email is required");
    expect(emailError("asha@")).toMatch(/valid email/);
    expect(emailError(" asha@company.com ")).toBeNull();
  });

  it("minLengthError matches the backend's 8-character password rule", () => {
    expect(minLengthError("", 8, "Password")).toBe("Password is required");
    expect(minLengthError("short", 8, "Password")).toBe("Password must be at least 8 characters");
    expect(minLengthError("longenough", 8, "Password")).toBeNull();
  });

  it("numberError rejects blank and non-numeric values", () => {
    expect(numberError("", "Amount")).toBe("Amount is required");
    expect(numberError("abc", "Amount")).toMatch(/valid number/);
    expect(numberError("12,500", "Amount")).toBeNull();
    expect(numberError(" 40 ", "Amount")).toBeNull();
  });

  it("urlError accepts only http and https addresses", () => {
    expect(urlError("")).toBe("Website is required");
    expect(urlError("company.com")).toMatch(/https:\/\//);
    expect(urlError("ftp://company.com")).toMatch(/https:\/\//);
    expect(urlError("https://company.com")).toBeNull();
  });

  it("collectErrors keeps only failing fields", () => {
    expect(collectErrors({ name: null, email: "Email is required" })).toEqual({ email: "Email is required" });
  });

  it("focusFirstError focuses the first field with an error", () => {
    document.body.innerHTML = '<input id="f-name" /><input id="f-email" />';
    focusFirstError({ name: undefined, email: "Email is required" }, "f-");
    expect(document.activeElement?.id).toBe("f-email");
    document.body.innerHTML = "";
  });
});
