"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { computePermissions, type PermissionsResult } from "@/lib/permissions";
import {
  getLocalDb,
  type CredoraLocalDb,
  type LocalAppCacheRecord,
  type LocalFieldRecord,
} from "./local-db";

export function useLocalDb(userId: string | undefined): CredoraLocalDb | null {
  return useMemo(() => {
    if (!userId || typeof window === "undefined") return null;
    return getLocalDb(userId);
  }, [userId]);
}

function broadcastFieldChange(appId: string, fieldId: string) {
  if (typeof window === "undefined" || !("BroadcastChannel" in window)) return;
  try {
    const ch = new BroadcastChannel("credora-local-sync");
    ch.postMessage({ appId, fieldId });
    ch.close();
  } catch {
    // Ignore
  }
}

function useBroadcastTick(appId: string | null): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (
      !appId ||
      typeof window === "undefined" ||
      !("BroadcastChannel" in window)
    ) {
      return;
    }
    const ch = new BroadcastChannel("credora-local-sync");
    ch.onmessage = (event: MessageEvent<{ appId?: string }>) => {
      if (event.data?.appId === appId) {
        setTick((t) => t + 1);
      }
    };
    return () => {
      ch.close();
    };
  }, [appId]);
  return tick;
}

interface BootstrapResponse {
  application: LocalAppCacheRecord;
  fields: Array<{
    fieldId: string;
    value: unknown;
    rev: number;
    seq: number;
    updatedAt: string;
  }>;
  uploads: Array<{
    id: string;
    slot: "idProof" | "incomeProof";
    fileName: string;
    sizeBytes: number;
    totalChunks: number;
    receivedChunks: Array<{ index: number; sha256: string }>;
    status: "uploading" | "complete";
  }>;
}

export function useBootstrapApplication(
  db: CredoraLocalDb | null,
  appId: string | null,
  isOnline: boolean
) {
  const [loading, setLoading] = useState(Boolean(db && appId));
  const [error, setError] = useState<string | null>(null);

  const cachedApp = useLiveQuery(
    async () => {
      if (!db || !appId) return undefined;
      return db.appsCache.get(appId);
    },
    [db, appId]
  );

  useEffect(() => {
    if (!db || !appId) {
      return;
    }

    let cancelled = false;
    async function bootstrap() {
      if (!db || !appId) return;
      if (!isOnline) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/applications/${appId}`);
        if (res.status === 404) {
          if (!cancelled) setError("Application not found.");
          return;
        }
        if (res.status === 401) {
          if (!cancelled) setError("Session expired. Please sign in again.");
          return;
        }
        if (!res.ok) {
          throw new Error("Bootstrap failed");
        }

        const data = (await res.json()) as BootstrapResponse;

        await db.transaction(
          "rw",
          [db.appsCache, db.fields, db.uploads, db.meta],
          async () => {
            await db.appsCache.put(data.application);

            for (const serverField of data.fields) {
              const local = await db.fields.get([appId, serverField.fieldId]);
              if (!local || !local.dirty) {
                await db.fields.put({
                  appId,
                  fieldId: serverField.fieldId,
                  value: serverField.value,
                  baseRev: serverField.rev,
                  dirty: false,
                  version: local?.version ?? 0,
                  updatedAt: Date.now(),
                });
              }
            }

            for (const serverUpload of data.uploads) {
              const key = `${appId}:${serverUpload.slot}`;
              const localUpload = await db.uploads.get(key);
              await db.uploads.put({
                key,
                appId,
                slot: serverUpload.slot,
                blob: localUpload?.blob,
                fileName: serverUpload.fileName,
                size: serverUpload.sizeBytes,
                nextChunk: serverUpload.receivedChunks.length,
                totalChunks: serverUpload.totalChunks,
                serverUploadId: serverUpload.id,
                status: serverUpload.status,
                updatedAt: Date.now(),
              });
            }

            const existingCursor = await db.meta.get(`cursor:${appId}`);
            const currentCursor =
              typeof existingCursor?.value === "number"
                ? existingCursor.value
                : 0;
            if (data.application.seq > currentCursor) {
              await db.meta.put({
                key: `cursor:${appId}`,
                value: data.application.seq,
              });
            }
          }
        );

        if (!cancelled) setError(null);
      } catch {
        // If offline or transient error, keep using cached Dexie state if present
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [db, appId, isOnline]);

  return { loading, error, application: cachedApp };
}

export function useApplicationFields(
  db: CredoraLocalDb | null,
  appId: string | null
): Record<string, LocalFieldRecord> {
  const bcTick = useBroadcastTick(appId);
  const rows = useLiveQuery(
    async () => {
      if (!db || !appId) return [];
      return db.fields.where("appId").equals(appId).toArray();
    },
    [db, appId, bcTick],
    [] as LocalFieldRecord[]
  );

  return useMemo(() => {
    const map: Record<string, LocalFieldRecord> = {};
    for (const row of rows) {
      map[row.fieldId] = row;
    }
    return map;
  }, [rows]);
}

export function useField<T = unknown>(
  db: CredoraLocalDb | null,
  appId: string | null,
  fieldId: string,
  defaultValue: T
): {
  value: T;
  setValue: (next: T, immediate?: boolean) => void;
  record: LocalFieldRecord | undefined;
} {
  const bcTick = useBroadcastTick(appId);
  const record = useLiveQuery(
    async () => {
      if (!db || !appId) return undefined;
      return db.fields.get([appId, fieldId]);
    },
    [db, appId, fieldId, bcTick]
  );

  const fieldKey = `${appId ?? ""}:${fieldId}`;
  const [draft, setDraft] = useState<{ key: string; value: T } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingValueRef = useRef<{ hasPending: boolean; value: T }>({
    hasPending: false,
    value: defaultValue,
  });

  const value =
    draft && draft.key === fieldKey
      ? draft.value
      : record?.value !== undefined
        ? (record.value as T)
        : defaultValue;

  const commitToDexie = useCallback(
    async (next: T) => {
      if (!db || !appId) return;
      const existing = await db.fields.get([appId, fieldId]);
      await db.fields.put({
        appId,
        fieldId,
        value: next,
        baseRev: existing?.baseRev ?? 0,
        dirty: true,
        version: (existing?.version ?? 0) + 1,
        conflict: existing?.conflict,
        updatedAt: Date.now(),
      });
      setDraft((prev) => (prev && prev.key === fieldKey ? null : prev));
      broadcastFieldChange(appId, fieldId);
    },
    [db, appId, fieldId, fieldKey]
  );

  const setValue = useCallback(
    (next: T, immediate: boolean = false) => {
      setDraft({ key: fieldKey, value: next });
      if (timerRef.current) clearTimeout(timerRef.current);

      if (immediate) {
        pendingValueRef.current = { hasPending: false, value: next };
        void commitToDexie(next);
        return;
      }

      pendingValueRef.current = { hasPending: true, value: next };
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        pendingValueRef.current.hasPending = false;
        void commitToDexie(next);
      }, 300);
    },
    [commitToDexie, fieldKey]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
        if (pendingValueRef.current.hasPending) {
          pendingValueRef.current.hasPending = false;
          void commitToDexie(pendingValueRef.current.value);
        }
      }
    };
  }, [commitToDexie]);

  return { value, setValue, record };
}

export function usePermissions(
  db: CredoraLocalDb | null,
  appId: string | null,
  status: "draft" | "submitted",
  isOnline: boolean
): PermissionsResult {
  const fields = useApplicationFields(db, appId);
  const uploads = useLiveQuery(
    async () => {
      if (!db || !appId) return [];
      return db.uploads.where("appId").equals(appId).toArray();
    },
    [db, appId],
    []
  );

  return useMemo(() => {
    const fieldValues: Record<string, unknown> = {};
    let hasConflicts = false;
    for (const [k, rec] of Object.entries(fields)) {
      fieldValues[k] = rec.value;
      if (rec.conflict) hasConflicts = true;
    }
    return computePermissions(
      fieldValues,
      uploads.map((u) => ({ slot: u.slot, status: u.status })),
      status,
      { hasConflicts, isOnline }
    );
  }, [fields, uploads, status, isOnline]);
}
