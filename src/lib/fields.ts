import { z } from "zod";

export type StepNumber = 1 | 2 | 3 | 4 | 5;

export interface SavedScenario {
  id: string;
  product: "personal" | "education" | "vehicle";
  amount: number;
  tenure: number;
  monthlyEmi: number;
  totalInterest: number;
  createdAt: string;
}

export const savedScenarioSchema = z.object({
  id: z.string().min(1),
  product: z.enum(["personal", "education", "vehicle"]),
  amount: z.number().finite().positive(),
  tenure: z.number().int().positive(),
  monthlyEmi: z.number().finite().nonnegative(),
  totalInterest: z.number().finite().nonnegative(),
  createdAt: z.string(),
});

export function calculateAgeYears(dobIso: string, now: Date = new Date()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dobIso)) return null;
  const [yearStr, monthStr, dayStr] = dobIso.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const birth = new Date(Date.UTC(year, month - 1, day));
  if (
    birth.getUTCFullYear() !== year ||
    birth.getUTCMonth() !== month - 1 ||
    birth.getUTCDate() !== day
  ) {
    return null;
  }

  let age = now.getUTCFullYear() - year;
  const mDiff = now.getUTCMonth() + 1 - month;
  if (mDiff < 0 || (mDiff === 0 && now.getUTCDate() < day)) {
    age -= 1;
  }
  return age;
}

export const FIELD_REGISTRY = {
  "personal.fullName": {
    id: "personal.fullName",
    step: 1 as StepNumber,
    label: "Full name",
    schema: z.string().trim().min(2, "Enter your full name").max(100),
  },
  "personal.dob": {
    id: "personal.dob",
    step: 1 as StepNumber,
    label: "Date of birth",
    schema: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format")
      .refine((val) => {
        const age = calculateAgeYears(val);
        return age !== null && age >= 21 && age <= 65;
      }, "Applicant age must be between 21 and 65"),
  },
  "personal.pan": {
    id: "personal.pan",
    step: 1 as StepNumber,
    label: "PAN-style ID",
    schema: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, "Format: ABCDE1234F"),
  },
  "personal.email": {
    id: "personal.email",
    step: 1 as StepNumber,
    label: "Email address",
    schema: z.string().trim().email("Enter a valid email address"),
  },
  "personal.phone": {
    id: "personal.phone",
    step: 1 as StepNumber,
    label: "Phone number",
    schema: z.coerce
      .string()
      .trim()
      .regex(/^[6-9][0-9]{9}$/, "Enter a 10-digit mobile starting with 6–9"),
  },
  "personal.city": {
    id: "personal.city",
    step: 1 as StepNumber,
    label: "City",
    schema: z.string().trim().min(2, "Enter your city").max(80),
  },

  "work.employmentType": {
    id: "work.employmentType",
    step: 2 as StepNumber,
    label: "Employment type",
    schema: z.enum(["salaried", "self_employed", "business"]),
  },
  "work.employer": {
    id: "work.employer",
    step: 2 as StepNumber,
    label: "Employer or business",
    schema: z.string().trim().min(2, "Enter employer or business name").max(120),
  },
  "work.monthlyIncome": {
    id: "work.monthlyIncome",
    step: 2 as StepNumber,
    label: "Monthly income",
    schema: z.coerce
      .number()
      .finite()
      .min(15000, "Monthly income must be at least ₹15,000")
      .max(100_000_000),
  },
  "work.existingEmis": {
    id: "work.existingEmis",
    step: 2 as StepNumber,
    label: "Existing EMIs",
    schema: z.coerce
      .number()
      .finite()
      .min(0, "Existing EMIs cannot be negative")
      .max(50_000_000),
  },
  "work.yearsExperience": {
    id: "work.yearsExperience",
    step: 2 as StepNumber,
    label: "Years of experience",
    schema: z.coerce
      .number()
      .finite()
      .min(0, "Experience cannot be negative")
      .max(60),
  },

  "loan.product": {
    id: "loan.product",
    step: 3 as StepNumber,
    label: "Loan product",
    schema: z.enum(["personal", "education", "vehicle"]),
  },
  "loan.amount": {
    id: "loan.amount",
    step: 3 as StepNumber,
    label: "Loan amount",
    schema: z.coerce
      .number()
      .finite()
      .min(50_000, "Minimum loan amount is ₹50,000")
      .max(2_500_000, "Maximum loan amount is ₹25,00,000"),
  },
  "loan.tenure": {
    id: "loan.tenure",
    step: 3 as StepNumber,
    label: "Tenure (months)",
    schema: z.coerce
      .number()
      .int("Tenure must be a whole number of months")
      .min(6, "Minimum tenure is 6 months")
      .max(84, "Maximum tenure is 84 months"),
  },
  "loan.purpose": {
    id: "loan.purpose",
    step: 3 as StepNumber,
    label: "Loan purpose",
    schema: z.string().trim().min(3, "Describe the loan purpose").max(200),
  },
  "scratch.scenarios": {
    id: "scratch.scenarios",
    step: 3 as StepNumber,
    label: "Saved EMI scenarios",
    schema: z.array(savedScenarioSchema).max(10),
  },

  "sign.consent": {
    id: "sign.consent",
    step: 5 as StepNumber,
    label: "Demo consent",
    schema: z.literal(true, {
      error: "Please confirm the demo consent checkbox",
    }),
  },
  "sign.typedName": {
    id: "sign.typedName",
    step: 5 as StepNumber,
    label: "Typed signature",
    schema: z.string().trim().min(2, "Type your full name to sign").max(100),
  },
} as const;

export type FieldId = keyof typeof FIELD_REGISTRY;

export function isValidFieldId(id: string): id is FieldId {
  return Object.prototype.hasOwnProperty.call(FIELD_REGISTRY, id);
}

export function getFieldLabel(fieldId: string): string {
  if (isValidFieldId(fieldId)) {
    return FIELD_REGISTRY[fieldId].label;
  }
  return fieldId;
}

export function validateFieldValue(
  fieldId: string,
  value: unknown
): { success: true; data: unknown } | { success: false; error: string } {
  if (!isValidFieldId(fieldId)) {
    return { success: false, error: `Unknown field: ${fieldId}` };
  }
  const res = FIELD_REGISTRY[fieldId].schema.safeParse(value);
  if (!res.success) {
    return {
      success: false,
      error: res.error.issues[0]?.message ?? "Invalid value",
    };
  }
  return { success: true, data: res.data };
}
