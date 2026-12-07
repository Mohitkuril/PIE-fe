import { describe, expect, it } from "vitest";
import { addDays, c2hPerms, canMoveInvoice, canMovePayout, contribution, isDuplicateInvoice, leaveDeduction, payoutAmount, payoutBalance, payoutStatusAfterPayment } from "./c2h-shared";

describe("C2H management rules", () => {
  it("contribution follows the brief's example", () => {
    const c = contribution(175000, 150000, 3000, 2000);
    expect(c.initial).toBe(25000);
    expect(c.after).toBe(20000);
    expect(c.marginPct).toBe(11.43);
  });
  it("margin is 0 when revenue is 0", () => {
    expect(contribution(0, 5000).marginPct).toBe(0);
  });
  it("due date follows payment terms", () => {
    expect(addDays("2026-10-01", 30)).toBe("2026-10-31");
    expect(addDays("2026-10-20", 15)).toBe("2026-11-04");
  });
  it("blocks duplicate invoices unless allowed", () => {
    const ex = [{ worker_id: "w1", period: "2026-10", status: "sent" }, { worker_id: "w2", period: "2026-10", status: "cancelled" }];
    expect(isDuplicateInvoice(ex, "w1", "2026-10", false)).toBe(true);
    expect(isDuplicateInvoice(ex, "w1", "2026-10", true)).toBe(false);
    expect(isDuplicateInvoice(ex, "w2", "2026-10", false)).toBe(false);
  });
  it("invoice must be approved before sending", () => {
    expect(canMoveInvoice("draft", "sent")).toBe(false);
    expect(canMoveInvoice("pending_approval", "approved")).toBe(true);
    expect(canMoveInvoice("paid", "cancelled")).toBe(false);
  });
  it("payout flow and partial payments", () => {
    expect(canMovePayout("draft", "paid")).toBe(false);
    expect(canMovePayout("approved", "scheduled")).toBe(true);
    expect(payoutAmount(150000, 10000, 2000, -500)).toBe(141500);
    expect(payoutBalance(150000, [{ amount: 100000 }]).balance).toBe(50000);
    expect(payoutStatusAfterPayment("scheduled", 150000, 100000)).toBe("partially_paid");
    expect(payoutStatusAfterPayment("partially_paid", 150000, 150000)).toBe("paid");
  });
  it("leave deduction only when agreement says so", () => {
    expect(leaveDeduction(44000, { working_days: 22, unpaid_leave: 2 }, true)).toBe(4000);
    expect(leaveDeduction(44000, { working_days: 22, unpaid_leave: 2 }, false)).toBe(0);
  });
  it("roles: ops vs finance vs approver vs recruiter", () => {
    expect(c2hPerms("admin", ["hr_ops"]).finance).toBe(false);
    expect(c2hPerms("admin", ["finance"]).ops).toBe(false);
    expect(c2hPerms("admin", ["approver"]).approve).toBe(true);
    expect(c2hPerms("recruiter", []).seeSalary).toBe(false);
  });
});
