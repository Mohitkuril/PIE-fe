import { describe, expect, it } from "vitest";
import { normalizePlanCredits, SCOPE_CREDIT_TYPES, visibleWallets, type CreditWallet } from "./credits";

const w = (credit_type: CreditWallet["credit_type"], feature: "PIE" | "HIRE"): CreditWallet => ({
  credit_type, feature, label: credit_type, enabled: true, balance: 1, monthly_allowance: 0, updated_at: null,
});

describe("typed credits helpers", () => {
  it("maps product scopes to credit types", () => {
    expect(SCOPE_CREDIT_TYPES.PIE).toEqual(["pie_report"]);
    expect(SCOPE_CREDIT_TYPES.HIRE).toEqual(["ai_screening", "ai_interview"]);
    expect(SCOPE_CREDIT_TYPES.BOTH).toHaveLength(3);
  });

  it("zeroes allowances outside the plan scope", () => {
    const all = { pie_report_credits: 5, ai_screening_credits: 6, ai_interview_credits: 7 };
    expect(normalizePlanCredits("PIE", all)).toEqual({ pie_report_credits: 5, ai_screening_credits: 0, ai_interview_credits: 0 });
    expect(normalizePlanCredits("HIRE", all)).toEqual({ pie_report_credits: 0, ai_screening_credits: 6, ai_interview_credits: 7 });
    expect(normalizePlanCredits("BOTH", all)).toEqual(all);
  });

  it("shows only wallets for enabled features", () => {
    const wallets = [w("pie_report", "PIE"), w("ai_screening", "HIRE"), w("ai_interview", "HIRE")];
    expect(visibleWallets(wallets, (c) => c === "PIE").map((x) => x.credit_type)).toEqual(["pie_report"]);
    expect(visibleWallets(wallets, (c) => c === "HIRE")).toHaveLength(2);
    expect(visibleWallets(undefined, () => true)).toEqual([]);
  });
});
