import { describe, expect, it } from "vitest";
import { billableAmount, c2hPerms, grossMargin, invoiceBalance, invoiceStatusFrom, payrollLine, termsFor } from "./c2h-shared";

describe("c2h rules", () => {
  it("prorates salary by unpaid leave", () => {
    expect(payrollLine(44000, { working_days: 22, unpaid_leave: 2 }, 10, 5).gross).toBe(40000);
    expect(payrollLine(44000, { working_days: 22, unpaid_leave: 2 }, 10, 5).net).toBe(36000);
  });
  it("bills monthly, daily and hourly models", () => {
    const a = { working_days: 20, unpaid_leave: 0, billable_units: 160 };
    expect(billableAmount("monthly", 100000, a).amount).toBe(100000);
    expect(billableAmount("daily", 5000, { ...a, billable_units: 0 }).amount).toBe(100000);
    expect(billableAmount("hourly", 1000, a).amount).toBe(160000);
  });
  it("margin = revenue - worker cost - other cost", () => {
    expect(grossMargin(100000, 60000, 5000)).toBe(35000);
  });
  it("balance and status track short payments", () => {
    const b = invoiceBalance(1000, [{ amount: 400, kind: "receipt" }, { amount: 100, kind: "credit_note" }]);
    expect(b.balance).toBe(500);
    expect(invoiceStatusFrom("sent", 1000, 500, null)).toBe("partially_paid");
    expect(invoiceStatusFrom("sent", 1000, 0, null)).toBe("paid");
  });
  it("recruiters cannot see salary or bank data", () => {
    const p = c2hPerms("recruiter", []);
    expect(p.seeSalary || p.seeBank || p.view).toBe(false);
    expect(c2hPerms("recruiter", ["finance"]).seeBank).toBe(false);
  });
  it("uses latest effective terms", () => {
    expect(termsFor([{ effective_from: "2026-01-01", r: 1 }, { effective_from: "2026-06-01", r: 2 }], "2026-05")?.r).toBe(1);
  });
});

import { quickMargin as qm } from "./c2h-shared";
import { test as t2, expect as e2 } from "vitest";
t2("quick calc: 45000 salary + 10000 extra", () => {
  e2(qm(45000, 10000, "markup")).toEqual({ clientPays: 55000, profit: 10000, marginPct: 18.18 });
});
t2("quick calc: total billing below salary is a loss", () => {
  e2(qm(45000, 10000, "total").profit).toBe(-35000);
});
