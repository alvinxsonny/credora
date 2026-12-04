"use client";

import { Lock, ShieldAlert } from "lucide-react";
import { useField } from "@/client/hooks";
import type { CredoraLocalDb, LocalFieldRecord } from "@/client/local-db";
import type { PermissionsResult } from "@/lib/permissions";
import { MoneyText } from "@/components/brand/money-text";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface StepReviewProps {
  db: CredoraLocalDb | null;
  appId: string;
  fields: Record<string, LocalFieldRecord>;
  permissions: PermissionsResult;
  lockedReason?: string;
  readOnly?: boolean;
}

export function StepReview({
  db,
  appId,
  fields,
  permissions,
  lockedReason,
  readOnly,
}: StepReviewProps) {
  const consent = useField<boolean>(db, appId, "sign.consent", false);
  const typedName = useField<string>(db, appId, "sign.typedName", "");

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

        {permissions.reasons.length > 0 ? (
          <p className="text-xs text-charcoal-600">
            {permissions.reasons[0]}
          </p>
        ) : null}

        <Button type="button" disabled className="w-full">
          Submit application (enabled in Phase 6)
        </Button>
      </div>
    </div>
  );
}
