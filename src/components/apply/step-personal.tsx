"use client";

import { ShieldAlert } from "lucide-react";
import { useField } from "@/client/hooks";
import type { CredoraLocalDb, LocalFieldRecord } from "@/client/local-db";
import { validateFieldValue } from "@/lib/fields";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldConflictBadge } from "@/components/sync/field-conflict-badge";

interface StepPersonalProps {
  db: CredoraLocalDb | null;
  appId: string;
  readOnly?: boolean;
  fields?: Record<string, LocalFieldRecord>;
}

export function StepPersonal({ db, appId, readOnly, fields }: StepPersonalProps) {
  const fullName = useField<string>(db, appId, "personal.fullName", "");
  const dob = useField<string>(db, appId, "personal.dob", "");
  const pan = useField<string>(db, appId, "personal.pan", "");
  const email = useField<string>(db, appId, "personal.email", "");
  const phone = useField<string>(db, appId, "personal.phone", "");
  const city = useField<string>(db, appId, "personal.city", "");

  function fieldError(fieldId: string, val: unknown): string | null {
    if (val === "" || val === undefined || val === null) return null;
    const res = validateFieldValue(fieldId, val);
    return res.success ? null : res.error;
  }

  const errors = {
    fullName: fieldError("personal.fullName", fullName.value),
    dob: fieldError("personal.dob", dob.value),
    pan: fieldError("personal.pan", pan.value),
    email: fieldError("personal.email", email.value),
    phone: fieldError("personal.phone", phone.value),
    city: fieldError("personal.city", city.value),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded-xl border border-orange-500/30 bg-orange-100/40 px-4 py-3 text-xs text-charcoal-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
        <span>
          <strong>Demo only.</strong> Do not enter real personal data, real PAN
          numbers, or sensitive documents.
        </span>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="personal.fullName">Full name</Label>
          <Input
            id="personal.fullName"
            data-field-id="personal.fullName"
            value={fullName.value}
            disabled={readOnly}
            onChange={(e) => fullName.setValue(e.target.value)}
            placeholder="Aarav Mehta"
          />
          {errors.fullName ? (
            <p className="text-xs text-red-600">{errors.fullName}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="personal.dob">Date of birth (age 21–65)</Label>
          <Input
            id="personal.dob"
            data-field-id="personal.dob"
            type="date"
            value={dob.value}
            disabled={readOnly}
            onChange={(e) => dob.setValue(e.target.value)}
          />
          {errors.dob ? (
            <p className="text-xs text-red-600">{errors.dob}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="personal.pan">PAN-style ID (demo)</Label>
          <Input
            id="personal.pan"
            data-field-id="personal.pan"
            value={pan.value}
            disabled={readOnly}
            onChange={(e) => pan.setValue(e.target.value.toUpperCase())}
            placeholder="ABCDE1234F"
            className="font-mono uppercase"
          />
          {errors.pan ? (
            <p className="text-xs text-red-600">{errors.pan}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="personal.email">Email address</Label>
          <Input
            id="personal.email"
            data-field-id="personal.email"
            type="email"
            value={email.value}
            disabled={readOnly}
            onChange={(e) => email.setValue(e.target.value)}
            placeholder="aarav@credora.demo"
          />
          {errors.email ? (
            <p className="text-xs text-red-600">{errors.email}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="personal.phone">Mobile number (10 digits)</Label>
          <Input
            id="personal.phone"
            data-field-id="personal.phone"
            type="tel"
            value={phone.value}
            disabled={readOnly}
            onChange={(e) => phone.setValue(e.target.value)}
            placeholder="9876543210"
            className="font-mono"
          />
          {errors.phone ? (
            <p className="text-xs text-red-600">{errors.phone}</p>
          ) : null}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="personal.city">
            City
            <FieldConflictBadge hasConflict={Boolean(fields?.["personal.city"]?.conflict)} />
          </Label>
          <Input
            id="personal.city"
            data-field-id="personal.city"
            value={city.value}
            disabled={readOnly}
            onChange={(e) => city.setValue(e.target.value)}
            placeholder="Bengaluru"
          />
          {errors.city ? (
            <p className="text-xs text-red-600">{errors.city}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
