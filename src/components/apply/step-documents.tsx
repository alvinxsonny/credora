"use client";

import { Lock } from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import type { CredoraLocalDb, LocalUploadRecord } from "@/client/local-db";
import { UploadRow } from "./upload-row";

interface StepDocumentsProps {
  db: CredoraLocalDb | null;
  appId: string;
  isOnline: boolean;
  lockedReason?: string;
  readOnly?: boolean;
}

export function StepDocuments({
  db,
  appId,
  isOnline,
  lockedReason,
  readOnly,
}: StepDocumentsProps) {
  const uploads = useLiveQuery(
    async () => {
      if (!db || !appId) return [];
      return db.uploads.where("appId").equals(appId).toArray();
    },
    [db, appId],
    [] as LocalUploadRecord[]
  );

  if (lockedReason) {
    return (
      <div className="rounded-xl border border-cloud-200 bg-cloud-50 p-6 text-center">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-cloud-200 bg-cloud-100 text-charcoal-600">
          <Lock className="h-5 w-5" />
        </div>
        <h3 className="text-base font-semibold text-charcoal-900">
          Documents locked
        </h3>
        <p className="mt-1.5 text-sm text-charcoal-600">{lockedReason}</p>
      </div>
    );
  }

  const bySlot = new Map(uploads.map((u) => [u.slot, u]));

  return (
    <div className="space-y-4">
      <p className="text-xs text-charcoal-600">
        Demo mode: files are split into 256 KB chunks and only SHA-256 hashes
        are recorded on the server (max 5 MB per file). Same-device reloads
        resume automatically.
      </p>

      <UploadRow
        db={db}
        appId={appId}
        slot="idProof"
        title="ID proof (demo)"
        description="Any sample PDF or image up to 5 MB."
        record={bySlot.get("idProof")}
        isOnline={isOnline}
        readOnly={readOnly}
      />

      <UploadRow
        db={db}
        appId={appId}
        slot="incomeProof"
        title="Income proof (demo)"
        description="Any sample payslip or statement up to 5 MB."
        record={bySlot.get("incomeProof")}
        isOnline={isOnline}
        readOnly={readOnly}
      />
    </div>
  );
}
