"use client";

import { useState } from "react";
import { CheckCircle2, Lock, ShieldAlert } from "lucide-react";
import { useField } from "@/client/hooks";
import type {
  CredoraLocalDb,
  LocalAppCacheRecord,
  LocalFieldRecord,
} from "@/client/local-db";
import type { PermissionsResult } from "@/lib/permissions";
import type { DemoDecision } from "@/lib/decision";
import { MoneyText } from "@/components/brand/money-text";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface StepReviewProps {
  db: CredoraLocalDb | null;
  appId: string;
  application: LocalAppCacheRecord | undefined;
  fields: Record<string, LocalFieldRecord>;
  permissions: PermissionsResult;
  isOnline: boolean;
  onSyncBeforeSubmit: () => Promise<void>;
  lockedReason?: string;
  readOnly?: boolean;
}

export function StepReview({
  db,
  appId,
  application,
  fields,
  permissions,
  isOnline,
  onSyncBeforeSubmit,
  lockedReason,
  readOnly,
}: StepReviewProps) {
  const consent = useField<boolean>(db, appId, "sign.consent", false);
  const typedName = useField<string>(db, appId, "sign.typedName", "");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (application?.status === "submitted") {
    const decision = application.decision as DemoDecision | null | undefined;
    return (
      <div
        data-testid="submitted-summary"
        className="space-y-5 rounded-xl border border-orange-500/40 bg-orange-100/30 p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-orange-500" />
            <h2 className="text-lg font-semibold text-charcoal-900">
              Application submitted
            </h2>
          </div>
          <Badge className="bg-charcoal-900 font-mono text-cloud-50">
            {application.referenceNo}
          </Badge>
        </div>

        {decision ? (
          <div className="rounded-xl border border-cloud-200 bg-cloud-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-charcoal-900">
                {decision.headline}
              </p>
              <span className="font-mono text-xs text-charcoal-600">
                EMI <MoneyText amount={decision.monthlyEmi} />/mo · DTI{" "}
                {decision.dtiPercent}%
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-charcoal-600">
              {decision.summary}
            </p>
          </div>
        ) : null}

        <p className="text-xs text-charcoal-600">
          This application is now read-only across all devices. Open the
          Activity drawer in the header to view the full timeline.
        </p>
      </div>
    );
  }

  if (lockedReason) {
    return (
      <div className="rounded-xl border border-cloud-200 bg-cloud-50 p-6 text-center">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-cloud-200 bg-cloud-100 text-charcoal-600">
          <Lock className="h-5 w-5" />
        </div>
        <h3 className="text-base font-semibold text-charcoal-900">
          Review &amp; e-sign locked
        </h3>
        <p className="mt-1.5 text-sm text-charcoal-600">{lockedReason}</p>
      </div>
    );
  }

  async function handleSubmit() {
    if (!db) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      await onSyncBeforeSubmit();
      const res = await fetch(`/api/applications/${appId}/submit`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        error?: string;
        application?: LocalAppCacheRecord;
        decision?: DemoDecision;
      };
      if (!res.ok) {
        setSubmitError(data.error ?? "Unable to submit application.");
        return;
      }
      if (data.application) {
        await db.appsCache.put({
          ...data.application,
          decision: data.decision as unknown as Record<string, unknown>,
        });
      }
    } catch {
      setSubmitError("Network error while submitting application.");
    } finally {
      setSubmitting(false);
    }
  }

  const val = (id: string) => fields[id]?.value;

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded-xl border border-orange-500/30 bg-orange-100/40 px-4 py-3 text-xs text-charcoal-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
        <span>
          <strong>Demo only.</strong> Do not enter real personal data.
          Submission generates a simulated reference number and rule-based
          decision.
        </span>
      </div>

      <div className="grid gap-4 rounded-xl border border-cloud-200 bg-cloud-50 p-5 sm:grid-cols-2">
        <div>
          <p className="font-mono text-[11px] uppercase text-charcoal-600">
            Applicant
          </p>
          <p className="mt-1 text-sm font-medium text-charcoal-900">
            {String(val("personal.fullName") ?? "—")}
          </p>
          <p className="font-mono text-xs text-charcoal-600">
            {String(val("personal.pan") ?? "—")} ·{" "}
            {String(val("personal.city") ?? "—")}
          </p>
        </div>

        <div>
          <p className="font-mono text-[11px] uppercase text-charcoal-600">
            Income
          </p>
          <p className="mt-1 text-sm font-medium text-charcoal-900">
            {String(val("work.employer") ?? "—")}
          </p>
          <p className="text-xs text-charcoal-600">
            <MoneyText amount={Number(val("work.monthlyIncome") ?? 0)} /> /
            month
          </p>
        </div>

        <div className="sm:col-span-2 border-t border-cloud-200 pt-3">
          <p className="font-mono text-[11px] uppercase text-charcoal-600">
            Requested loan
          </p>
          <p className="mt-1 text-sm font-medium capitalize text-charcoal-900">
            {String(val("loan.product") ?? "personal")} ·{" "}
            <MoneyText amount={Number(val("loan.amount") ?? 0)} /> for{" "}
            {String(val("loan.tenure") ?? "36")} months
          </p>
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-cloud-200 bg-cloud-50 p-5">
        <div className="flex items-start gap-3">
          <Checkbox
            id="sign.consent"
            data-testid="sign-consent"
            checked={Boolean(consent.value)}
            disabled={readOnly}
            onCheckedChange={(checked) =>
              consent.setValue(Boolean(checked), true)
            }
          />
          <Label
            htmlFor="sign.consent"
            className="text-xs leading-relaxed text-charcoal-600"
          >
            I confirm this is simulated demo data and consent to rule-based
            demo evaluation.
          </Label>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="sign.typedName">
            Type your full name to e-sign
          </Label>
          <Input
            id="sign.typedName"
            data-field-id="sign.typedName"
            value={typedName.value}
            disabled={readOnly}
            onChange={(e) => typedName.setValue(e.target.value)}
            placeholder={String(val("personal.fullName") ?? "Full name")}
          />
        </div>

        {!isOnline ? (
          <p className="text-xs text-orange-500">
            Connect to the internet to submit your application.
          </p>
        ) : permissions.reasons.length > 0 ? (
          <p className="text-xs text-charcoal-600">
            {permissions.reasons[0]}
          </p>
        ) : null}

        {submitError ? (
          <p className="text-xs text-red-600">{submitError}</p>
        ) : null}

        <Button
          type="button"
          disabled={!permissions.canSubmit || submitting || !isOnline}
          onClick={() => void handleSubmit()}
          className="w-full bg-charcoal-900 text-cloud-50 hover:bg-charcoal-800"
        >
          {submitting ? "Submitting…" : "Submit application"}
        </Button>
      </div>
    </div>
  );
}
