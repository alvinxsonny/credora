import { describe, expect, it } from "vitest";
import { validateFieldValue } from "@/lib/fields";
import { validateStepFields } from "@/lib/steps";
import { computePermissions } from "@/lib/permissions";

const VALID_FIELDS: Record<string, unknown> = {
  "personal.fullName": "Aarav Mehta",
  "personal.dob": "1994-06-15",
  "personal.pan": "ABCDE1234F",
  "personal.email": "aarav@example.com",
  "personal.phone": "9876543210",
  "personal.city": "Bengaluru",
  "work.employmentType": "salaried",
  "work.employer": "Northstar Systems",
  "work.monthlyIncome": 95000,
  "work.existingEmis": 8000,
  "work.yearsExperience": 5,
  "loan.product": "personal",
  "loan.amount": 500000,
  "loan.tenure": 36,
  "loan.purpose": "Home renovation",
  "sign.consent": true,
  "sign.typedName": "Aarav Mehta",
};

describe("field and step validation", () => {
  it("validates PAN and phone formats", () => {
    expect(validateFieldValue("personal.pan", "ABCDE1234F").success).toBe(true);
    expect(validateFieldValue("personal.pan", "INVALID").success).toBe(false);
    expect(validateFieldValue("personal.phone", "9876543210").success).toBe(
      true
    );
    expect(validateFieldValue("personal.phone", "1234567890").success).toBe(
      false
    );
  });

  it("enforces age 21 to 65 and income >= 15000", () => {
    expect(validateFieldValue("personal.dob", "2020-01-01").success).toBe(
      false
    );
    expect(validateFieldValue("work.monthlyIncome", 14999).success).toBe(false);
    expect(validateFieldValue("work.monthlyIncome", 15000).success).toBe(true);
  });

  it("validates complete steps 1 to 3", () => {
    expect(validateStepFields(1, VALID_FIELDS).valid).toBe(true);
    expect(validateStepFields(2, VALID_FIELDS).valid).toBe(true);
    expect(validateStepFields(3, VALID_FIELDS).valid).toBe(true);
  });
});

describe("computePermissions", () => {
  it("locks steps 4 and 5 when step 2 is incomplete", () => {
    const partial = { ...VALID_FIELDS, "work.monthlyIncome": 5000 };
    const perms = computePermissions(partial, [], "draft");
    expect(perms.unlockedSteps).toEqual([1, 2, 3]);
    expect(perms.locks[4]).toBeDefined();
    expect(perms.locks[5]).toBeDefined();
    expect(perms.canSubmit).toBe(false);
  });

  it("unlocks step 4 when steps 1 to 3 are valid, and locks step 5 until uploads complete", () => {
    const permsNoUploads = computePermissions(VALID_FIELDS, [], "draft");
    expect(permsNoUploads.unlockedSteps).toEqual([1, 2, 3, 4]);
    expect(permsNoUploads.locks[5]).toContain("ID proof");
    expect(permsNoUploads.canSubmit).toBe(false);

    const permsComplete = computePermissions(
      VALID_FIELDS,
      [
        { slot: "idProof", status: "complete" },
        { slot: "incomeProof", status: "complete" },
      ],
      "draft",
      { isOnline: true, hasConflicts: false }
    );
    expect(permsComplete.unlockedSteps).toEqual([1, 2, 3, 4, 5]);
    expect(permsComplete.canSubmit).toBe(true);
  });

  it("blocks submit when offline, conflicted, or signature mismatches", () => {
    const uploads = [
      { slot: "idProof" as const, status: "complete" as const },
      { slot: "incomeProof" as const, status: "complete" as const },
    ];
    expect(
      computePermissions(VALID_FIELDS, uploads, "draft", { isOnline: false })
        .canSubmit
    ).toBe(false);
    expect(
      computePermissions(VALID_FIELDS, uploads, "draft", { hasConflicts: true })
        .canSubmit
    ).toBe(false);
    expect(
      computePermissions(
        { ...VALID_FIELDS, "sign.typedName": "Someone Else" },
        uploads,
        "draft",
        { isOnline: true }
      ).canSubmit
    ).toBe(false);
  });
});
