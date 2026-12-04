import { z } from "zod";
import { FIELD_REGISTRY, type StepNumber } from "./fields";

export interface StepDefinition {
  step: StepNumber;
  key: "personal" | "work" | "loan" | "documents" | "review";
  title: string;
  shortTitle: string;
  description: string;
}

export const STEPS: StepDefinition[] = [
  {
    step: 1,
    key: "personal",
    title: "Personal details",
    shortTitle: "Personal",
    description: "Basic applicant details (demo data only).",
  },
  {
    step: 2,
    key: "work",
    title: "Work & income",
    shortTitle: "Work",
    description: "Employment type, monthly income, and existing EMIs.",
  },
  {
    step: 3,
    key: "loan",
    title: "Loan details & EMI",
    shortTitle: "Loan",
    description: "Choose a product, amount, tenure, and compare scenarios.",
  },
  {
    step: 4,
    key: "documents",
    title: "Documents",
    shortTitle: "Documents",
    description: "Resumable chunked upload for ID proof and income proof.",
  },
  {
    step: 5,
    key: "review",
    title: "Review & e-sign",
    shortTitle: "Review",
    description: "Verify all details, consent, and sign to submit.",
  },
];

export const step1Schema = z.object({
  "personal.fullName": FIELD_REGISTRY["personal.fullName"].schema,
  "personal.dob": FIELD_REGISTRY["personal.dob"].schema,
  "personal.pan": FIELD_REGISTRY["personal.pan"].schema,
  "personal.email": FIELD_REGISTRY["personal.email"].schema,
  "personal.phone": FIELD_REGISTRY["personal.phone"].schema,
  "personal.city": FIELD_REGISTRY["personal.city"].schema,
});

export const step2Schema = z.object({
  "work.employmentType": FIELD_REGISTRY["work.employmentType"].schema.default("salaried"),
  "work.employer": FIELD_REGISTRY["work.employer"].schema,
  "work.monthlyIncome": FIELD_REGISTRY["work.monthlyIncome"].schema,
  "work.existingEmis": FIELD_REGISTRY["work.existingEmis"].schema.default(0),
  "work.yearsExperience": FIELD_REGISTRY["work.yearsExperience"].schema,
});

export const step3Schema = z.object({
  "loan.product": FIELD_REGISTRY["loan.product"].schema.default("personal"),
  "loan.amount": FIELD_REGISTRY["loan.amount"].schema.default(500000),
  "loan.tenure": FIELD_REGISTRY["loan.tenure"].schema.default(36),
  "loan.purpose": FIELD_REGISTRY["loan.purpose"].schema,
});

export const step5Schema = z.object({
  "sign.consent": FIELD_REGISTRY["sign.consent"].schema,
  "sign.typedName": FIELD_REGISTRY["sign.typedName"].schema,
});

export function validateStepFields(
  step: 1 | 2 | 3 | 5,
  fields: Record<string, unknown>
): { valid: boolean; errors: Record<string, string> } {
  const schema =
    step === 1
      ? step1Schema
      : step === 2
        ? step2Schema
        : step === 3
          ? step3Schema
          : step5Schema;

  const res = schema.safeParse(fields);
  if (res.success) {
    return { valid: true, errors: {} };
  }

  const errors: Record<string, string> = {};
  for (const issue of res.error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !errors[key]) {
      errors[key] = issue.message;
    }
  }
  return { valid: false, errors };
}
