import { describe, expect, it } from "vitest";
import { calculateEmi, LOAN_PRODUCTS } from "@/lib/emi";

describe("calculateEmi", () => {
  it("computes reducing-balance EMI, total interest, and total payable", () => {
    const res = calculateEmi(500_000, 12, 12);
    // Standard EMI for 5L at 12% p.a. (1% monthly) for 12 months is ~44,424
    expect(res.monthlyEmi).toBe(44424);
    expect(res.totalPayable).toBeGreaterThan(500_000);
    expect(res.totalInterest).toBe(res.totalPayable - 500_000);
  });

  it("handles zero interest rate gracefully", () => {
    const res = calculateEmi(120_000, 0, 12);
    expect(res.monthlyEmi).toBe(10_000);
    expect(res.totalInterest).toBe(0);
    expect(res.totalPayable).toBe(120_000);
  });

  it("exposes three demo products with fixed annual rates", () => {
    expect(LOAN_PRODUCTS.personal.annualRate).toBe(11.5);
    expect(LOAN_PRODUCTS.education.annualRate).toBe(9.2);
    expect(LOAN_PRODUCTS.vehicle.annualRate).toBe(9.8);
  });
});
