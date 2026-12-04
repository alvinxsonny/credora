import { describe, expect, it } from "vitest";
import { evaluateDecision } from "@/lib/decision";

describe("evaluateDecision", () => {
  it("returns pre_approved when EMI is at most 50% of net income", () => {
    const res = evaluateDecision({
      "loan.product": "personal",
      "loan.amount": 300000,
      "loan.tenure": 36,
      "work.monthlyIncome": 100000,
      "work.existingEmis": 5000,
    });
    expect(res.outcome).toBe("pre_approved");
    expect(res.headline).toContain("Pre-approved");
    expect(res.monthlyEmi).toBeGreaterThan(0);
  });

  it("returns needs_review when EMI exceeds 50% of net income", () => {
    const res = evaluateDecision({
      "loan.product": "personal",
      "loan.amount": 2000000,
      "loan.tenure": 12,
      "work.monthlyIncome": 60000,
      "work.existingEmis": 15000,
    });
    expect(res.outcome).toBe("needs_review");
    expect(res.headline).toContain("Needs review");
  });
});
