"use client";

import { FileUp, Lock } from "lucide-react";

interface StepDocumentsProps {
  lockedReason?: string;
}

export function StepDocuments({ lockedReason }: StepDocumentsProps) {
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

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-cloud-200 bg-cloud-50 p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cloud-200 bg-cloud-100 text-charcoal-900">
            <FileUp className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-charcoal-900">
              ID proof &amp; Income proof
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-charcoal-600">
              Steps 1 to 3 are complete and Document upload is unlocked.
              Resumable 256 KB chunked uploads (SHA-256 verification only, demo
              mode) will be enabled in Phase 6.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
