"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, FileUp, PauseCircle, RefreshCw } from "lucide-react";
import type { CredoraLocalDb, LocalUploadRecord } from "@/client/local-db";
import { resumeStoredUpload, startOrResumeUpload } from "@/client/uploads";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

interface UploadRowProps {
  db: CredoraLocalDb | null;
  appId: string;
  slot: "idProof" | "incomeProof";
  title: string;
  description: string;
  record: LocalUploadRecord | undefined;
  isOnline: boolean;
  readOnly?: boolean;
}

export function UploadRow({
  db,
  appId,
  slot,
  title,
  description,
  record,
  isOnline,
  readOnly,
}: UploadRowProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Auto-resume when back online if we have the Blob locally
  useEffect(() => {
    if (!db || !isOnline || !record?.blob || record.status === "complete") {
      return;
    }
    void resumeStoredUpload(db, appId, slot, isOnline);
  }, [db, appId, slot, isOnline, record?.blob, record?.status]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !db) return;
    setError(null);
    try {
      await startOrResumeUpload(db, appId, slot, file, isOnline);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const total = record?.totalChunks ?? 0;
  const done = record?.nextChunk ?? 0;
  const percent =
    record?.status === "complete"
      ? 100
      : total > 0
        ? Math.min(99, Math.round((done / total) * 100))
        : 0;

  const needsReselect = Boolean(
    record && !record.blob && record.status !== "complete"
  );

  return (
    <div
      data-testid={`upload-${slot}`}
      className="rounded-xl border border-cloud-200 bg-cloud-50 p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-charcoal-900">{title}</h3>
          <p className="mt-0.5 text-xs text-charcoal-600">{description}</p>
        </div>

        <input
          ref={inputRef}
          type="file"
          data-testid={`upload-input-${slot}`}
          className="hidden"
          disabled={readOnly}
          onChange={(e) => void handleFileChange(e)}
        />

        {!readOnly ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            className="border-cloud-200 bg-cloud-100 text-charcoal-900"
          >
            <FileUp className="mr-1.5 h-3.5 w-3.5" />
            {needsReselect
              ? "Re-select file to continue"
              : record
                ? "Replace file"
                : "Choose file"}
          </Button>
        ) : null}
      </div>

      {record ? (
        <div className="mt-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="truncate font-mono text-charcoal-900">
              {record.fileName}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-charcoal-600">
              {record.status === "complete" ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-orange-500" />
                  <span>Complete (100%)</span>
                </>
              ) : !isOnline ? (
                <>
                  <PauseCircle className="h-3.5 w-3.5 text-orange-500" />
                  <span>Paused offline ({percent}%)</span>
                </>
              ) : needsReselect ? (
                <span>{percent}% uploaded · re-select same file</span>
              ) : (
                <>
                  <RefreshCw className="h-3 w-3 animate-spin text-orange-500" />
                  <span>
                    Chunk {done} of {total} ({percent}%)
                  </span>
                </>
              )}
            </span>
          </div>
          <Progress value={percent} className="h-1.5" />
        </div>
      ) : null}

      {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
