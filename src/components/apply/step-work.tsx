"use client";

import { useField } from "@/client/hooks";
import type { CredoraLocalDb, LocalFieldRecord } from "@/client/local-db";
import { validateFieldValue } from "@/lib/fields";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldConflictBadge } from "@/components/sync/field-conflict-badge";

interface StepWorkProps {
  db: CredoraLocalDb | null;
  appId: string;
  readOnly?: boolean;
  fields?: Record<string, LocalFieldRecord>;
}

export function StepWork({ db, appId, readOnly, fields }: StepWorkProps) {
  const employmentType = useField<string>(
    db,
    appId,
    "work.employmentType",
    "salaried"
  );
  const employer = useField<string>(db, appId, "work.employer", "");
  const monthlyIncome = useField<number | string>(
    db,
    appId,
    "work.monthlyIncome",
    ""
  );
  const existingEmis = useField<number | string>(
    db,
    appId,
    "work.existingEmis",
    0
  );
  const yearsExperience = useField<number | string>(
    db,
    appId,
    "work.yearsExperience",
    ""
  );

  function fieldError(fieldId: string, val: unknown): string | null {
    if (val === "" || val === undefined || val === null) return null;
    const res = validateFieldValue(fieldId, val);
    return res.success ? null : res.error;
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor="work.employmentType">Employment type</Label>
        <select
          id="work.employmentType"
          data-field-id="work.employmentType"
          value={employmentType.value}
          disabled={readOnly}
          onChange={(e) => employmentType.setValue(e.target.value, true)}
          className="h-9 w-full rounded-lg border border-cloud-200 bg-cloud-50 px-3 text-sm text-charcoal-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
        >
          <option value="salaried">Salaried</option>
          <option value="self_employed">Self-employed</option>
          <option value="business">Business owner</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="work.employer">Employer or business name</Label>
        <Input
          id="work.employer"
          data-field-id="work.employer"
          value={employer.value}
          disabled={readOnly}
          onChange={(e) => employer.setValue(e.target.value)}
          placeholder="Northstar Systems"
        />
        {fieldError("work.employer", employer.value) ? (
          <p className="text-xs text-red-600">
            {fieldError("work.employer", employer.value)}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="work.monthlyIncome">
          Monthly income (INR)
          <FieldConflictBadge
            hasConflict={Boolean(fields?.["work.monthlyIncome"]?.conflict)}
          />
        </Label>
        <Input
          id="work.monthlyIncome"
          data-field-id="work.monthlyIncome"
          type="number"
          min={0}
          value={monthlyIncome.value}
          disabled={readOnly}
          onChange={(e) =>
            monthlyIncome.setValue(
              e.target.value === "" ? "" : Number(e.target.value)
            )
          }
          placeholder="95000"
          className="font-mono tabular-nums"
        />
        {fieldError("work.monthlyIncome", monthlyIncome.value) ? (
          <p className="text-xs text-red-600">
            {fieldError("work.monthlyIncome", monthlyIncome.value)}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="work.existingEmis">Existing monthly EMIs (INR)</Label>
        <Input
          id="work.existingEmis"
          data-field-id="work.existingEmis"
          type="number"
          min={0}
          value={existingEmis.value}
          disabled={readOnly}
          onChange={(e) =>
            existingEmis.setValue(
              e.target.value === "" ? "" : Number(e.target.value)
            )
          }
          placeholder="0"
          className="font-mono tabular-nums"
        />
        {fieldError("work.existingEmis", existingEmis.value) ? (
          <p className="text-xs text-red-600">
            {fieldError("work.existingEmis", existingEmis.value)}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="work.yearsExperience">Years of experience</Label>
        <Input
          id="work.yearsExperience"
          data-field-id="work.yearsExperience"
          type="number"
          min={0}
          max={60}
          value={yearsExperience.value}
          disabled={readOnly}
          onChange={(e) =>
            yearsExperience.setValue(
              e.target.value === "" ? "" : Number(e.target.value)
            )
          }
          placeholder="5"
          className="font-mono tabular-nums"
        />
        {fieldError("work.yearsExperience", yearsExperience.value) ? (
          <p className="text-xs text-red-600">
            {fieldError("work.yearsExperience", yearsExperience.value)}
          </p>
        ) : null}
      </div>
    </div>
  );
}
