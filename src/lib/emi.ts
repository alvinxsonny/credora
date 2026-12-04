export type LoanProduct = "personal" | "education" | "vehicle";

export interface ProductInfo {
  id: LoanProduct;
  label: string;
  annualRate: number;
  description: string;
}

export const LOAN_PRODUCTS: Record<LoanProduct, ProductInfo> = {
  personal: {
    id: "personal",
    label: "Personal Loan",
    annualRate: 11.5,
    description: "Flexible funds for planned or unexpected expenses.",
  },
  education: {
    id: "education",
    label: "Education Loan",
    annualRate: 9.2,
    description: "Tuition and living support with lower demo rates.",
  },
  vehicle: {
    id: "vehicle",
    label: "Vehicle Loan",
    annualRate: 9.8,
    description: "Two-wheeler or car financing with predictable EMIs.",
  },
};

export interface EmiBreakdown {
  principal: number;
  annualRate: number;
  tenureMonths: number;
  monthlyEmi: number;
  totalInterest: number;
  totalPayable: number;
}

/**
 * Standard reducing-balance EMI calculation.
 * monthlyRate = annualRate / 12 / 100
 */
export function calculateEmi(
  principal: number,
  annualRate: number,
  tenureMonths: number
): EmiBreakdown {
  const safePrincipal = Math.max(0, Number.isFinite(principal) ? principal : 0);
  const safeMonths = Math.max(
    1,
    Math.round(Number.isFinite(tenureMonths) ? tenureMonths : 1)
  );
  const safeRate = Math.max(0, Number.isFinite(annualRate) ? annualRate : 0);
  const monthlyRate = safeRate / 12 / 100;

  if (monthlyRate === 0) {
    const monthlyEmi = Math.round(safePrincipal / safeMonths);
    const totalPayable = monthlyEmi * safeMonths;
    return {
      principal: safePrincipal,
      annualRate: safeRate,
      tenureMonths: safeMonths,
      monthlyEmi,
      totalInterest: Math.max(0, totalPayable - safePrincipal),
      totalPayable,
    };
  }

  const factor = Math.pow(1 + monthlyRate, safeMonths);
  const rawMonthly = (safePrincipal * monthlyRate * factor) / (factor - 1);
  const monthlyEmi = Math.round(rawMonthly);
  const totalPayable = Math.round(rawMonthly * safeMonths);
  const totalInterest = Math.max(0, totalPayable - safePrincipal);

  return {
    principal: safePrincipal,
    annualRate: safeRate,
    tenureMonths: safeMonths,
    monthlyEmi,
    totalInterest,
    totalPayable,
  };
}
