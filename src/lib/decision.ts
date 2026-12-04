import { calculateEmi, LOAN_PRODUCTS, type LoanProduct } from "./emi";

export interface DemoDecision {
  outcome: "pre_approved" | "needs_review";
  headline: string;
  summary: string;
  monthlyEmi: number;
  dtiPercent: number;
}

/**
 * Deterministic demo credit decision rule.
 * Pre-approved when calculated EMI is at most 50% of (monthlyIncome - existingEmis).
 */
export function evaluateDecision(fields: Record<string, unknown>): DemoDecision {
  const productRaw = String(fields["loan.product"] ?? "personal") as LoanProduct;
  const product = LOAN_PRODUCTS[productRaw] ?? LOAN_PRODUCTS.personal;
  const amount = Number(fields["loan.amount"] ?? 0);
  const tenure = Number(fields["loan.tenure"] ?? 36);
  const monthlyIncome = Number(fields["work.monthlyIncome"] ?? 0);
  const existingEmis = Number(fields["work.existingEmis"] ?? 0);

  const emi = calculateEmi(amount, product.annualRate, tenure);
  const disposableIncome = Math.max(0, monthlyIncome - existingEmis);
  const dtiPercent =
    monthlyIncome > 0
      ? Math.round(((emi.monthlyEmi + existingEmis) / monthlyIncome) * 100)
      : 100;

  if (disposableIncome > 0 && emi.monthlyEmi <= disposableIncome * 0.5) {
    return {
      outcome: "pre_approved",
      headline: "Pre-approved (Demo)",
      summary: `Estimated EMI of ₹${emi.monthlyEmi.toLocaleString("en-IN")}/mo fits within 50% of your net monthly income after existing EMIs.`,
      monthlyEmi: emi.monthlyEmi,
      dtiPercent,
    };
  }

  return {
    outcome: "needs_review",
    headline: "Needs review (Demo)",
    summary: `Estimated EMI of ₹${emi.monthlyEmi.toLocaleString("en-IN")}/mo exceeds 50% of your net monthly income after existing EMIs. A shorter amount or longer tenure may qualify.`,
    monthlyEmi: emi.monthlyEmi,
    dtiPercent,
  };
}
