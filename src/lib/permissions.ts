import type { StepNumber } from "./fields";
import { validateStepFields } from "./steps";

export interface UploadStatusInfo {
  slot: "idProof" | "incomeProof";
  status: "uploading" | "complete";
}

export interface PermissionsResult {
  unlockedSteps: StepNumber[];
  locks: Partial<Record<StepNumber, string>>;
  canSubmit: boolean;
  reasons: string[];
}

export interface ComputePermissionsOptions {
  hasConflicts?: boolean;
  isOnline?: boolean;
}

/**
 * Pure shared permission & gating function (Section 6.8).
 * Used identically on client (offline-capable) and server (authoritative).
 */
export function computePermissions(
  fields: Record<string, unknown>,
  uploads: UploadStatusInfo[],
  status: "draft" | "submitted",
  opts: ComputePermissionsOptions = {}
): PermissionsResult {
  const s1 = validateStepFields(1, fields);
  const s2 = validateStepFields(2, fields);
  const s3 = validateStepFields(3, fields);
  const s5 = validateStepFields(5, fields);

  const idProofDone = uploads.some(
    (u) => u.slot === "idProof" && u.status === "complete"
  );
  const incomeProofDone = uploads.some(
    (u) => u.slot === "incomeProof" && u.status === "complete"
  );
  const allUploadsDone = idProofDone && incomeProofDone;

  const unlockedSteps: StepNumber[] = [1, 2, 3];
  const locks: Partial<Record<StepNumber, string>> = {};

  const prereqFailures: string[] = [];
  if (!s1.valid) prereqFailures.push("Step 1 (Personal details) is incomplete");
  if (!s2.valid) prereqFailures.push("Step 2 (Work & income) is incomplete");
  if (!s3.valid) prereqFailures.push("Step 3 (Loan details) is incomplete");

  if (prereqFailures.length === 0) {
    unlockedSteps.push(4);
  } else {
    locks[4] = `Complete previous steps first: ${prereqFailures[0]}.`;
  }

  if (prereqFailures.length > 0) {
    locks[5] = `Complete steps 1 to 3 and upload both documents first.`;
  } else if (!allUploadsDone) {
    const missing: string[] = [];
    if (!idProofDone) missing.push("ID proof");
    if (!incomeProofDone) missing.push("Income proof");
    locks[5] = `Upload ${missing.join(" and ")} in Step 4 to unlock Review & e-sign.`;
  } else {
    unlockedSteps.push(5);
  }

  const reasons: string[] = [];
  if (status === "submitted") {
    reasons.push("Application is already submitted.");
  }
  if (prereqFailures.length > 0) {
    reasons.push(...prereqFailures);
  }
  if (!allUploadsDone) {
    reasons.push("Both ID proof and income proof must be uploaded.");
  }
  if (!s5.valid) {
    const firstErr = Object.values(s5.errors)[0];
    reasons.push(firstErr ?? "Consent and typed signature are required.");
  }

  const fullName =
    typeof fields["personal.fullName"] === "string"
      ? fields["personal.fullName"].trim().toLowerCase()
      : "";
  const typedName =
    typeof fields["sign.typedName"] === "string"
      ? fields["sign.typedName"].trim().toLowerCase()
      : "";

  if (s5.valid && fullName && typedName !== fullName) {
    reasons.push("Typed signature must match your full name from Step 1.");
  }

  if (opts.hasConflicts) {
    reasons.push("Resolve open sync conflicts before submitting.");
  }
  if (opts.isOnline === false) {
    reasons.push("Connect to the internet to submit your application.");
  }

  const canSubmit = status === "draft" && reasons.length === 0;

  return {
    unlockedSteps,
    locks,
    canSubmit,
    reasons,
  };
}
