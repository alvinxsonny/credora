"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import {
  applyRemote,
  applyResults,
  pendingOps,
  resolveConflict,
  type Client,
  type Json,
  type OpResult,
} from "@/lib/sync-core";
import { getDeviceIdentity, type CredoraLocalDb } from "./local-db";
import { getOwnSnapshot } from "./snapshot";

export type SyncState =
  | "idle"
  | "syncing"
  | "offline"
  | "error"
  | "session_expired";

export interface SyncDeviceInfo {
  deviceId: string;
  deviceName: string;
  lastSeenAt: string;
}

export interface OtherDeviceSnapshot {
  deviceId: string;
  deviceName: string;
  snapshot: Record<string, unknown>;
  lastSeenAt: string;
}

interface SyncApiResponse {
  results: OpResult[];
  changes: Array<{
    fieldId: string;
    value: Json;
    rev: number;
    seq: number;
  }>;
  seq: number;
  devices: SyncDeviceInfo[];
  otherSnapshots: OtherDeviceSnapshot[];
}

export class SyncEngine {
  private db: CredoraLocalDb;
  private appId: string;
  private simulatedOffline = false;
  private inFlight = false;
  private pollTimer: ReturnType<typeof setTimeout> | null = null;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private failureCount = 0;
  private destroyed = false;
  private latestBeaconPayload: string | null = null;
  private onStatusChange: (patch: Partial<SyncStatusSnapshot>) => void;

  constructor(
    db: CredoraLocalDb,
    appId: string,
    onStatusChange: (patch: Partial<SyncStatusSnapshot>) => void
  ) {
    this.db = db;
    this.appId = appId;
    this.onStatusChange = onStatusChange;
  }

  start() {
    this.destroyed = false;
    window.addEventListener("online", this.handleOnline);
    window.addEventListener("offline", this.handleOffline);
    window.addEventListener("pagehide", this.handlePageHide);
    document.addEventListener("visibilitychange", this.handleVisibility);

    void this.initAndSync();
  }

  stop() {
    this.destroyed = true;
    if (this.pollTimer) clearTimeout(this.pollTimer);
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    window.removeEventListener("online", this.handleOnline);
    window.removeEventListener("offline", this.handleOffline);
    window.removeEventListener("pagehide", this.handlePageHide);
    document.removeEventListener("visibilitychange", this.handleVisibility);
  }

  async prepareBeaconPayload() {
    try {
      const { deviceId, deviceName } = await getDeviceIdentity(this.db);
      const cursorMeta = await this.db.meta.get(`cursor:${this.appId}`);
      const cursor =
        typeof cursorMeta?.value === "number" ? cursorMeta.value : 0;
      const fieldRows = await this.db.fields
        .where("appId")
        .equals(this.appId)
        .toArray();
      const clientState: Client = { deviceId, cursor, fields: {} };
      for (const row of fieldRows) {
        clientState.fields[row.fieldId] = {
          value: (row.value ?? null) as Json,
          baseRev: row.baseRev,
          dirty: row.dirty,
          version: row.version,
          conflict: row.conflict
            ? {
                serverValue: (row.conflict.serverValue ?? null) as Json,
                serverRev: row.conflict.serverRev,
              }
            : undefined,
        };
      }
      const ops = pendingOps(clientState);
      const ownSnap = await getOwnSnapshot(this.db, this.appId);
      const pendingCount = fieldRows.filter((f) => f.dirty).length;
      if (ops.length === 0 && !ownSnap) {
        this.latestBeaconPayload = null;
        return;
      }
      this.latestBeaconPayload = JSON.stringify({
        applicationId: this.appId,
        deviceId,
        deviceName,
        since: cursor,
        ops,
        snapshot: ownSnap
          ? {
              step: ownSnap.step,
              scrollByStep: ownSnap.scrollByStep,
              focusedFieldId: ownSnap.focusedFieldId,
              openPanels: ownSnap.openPanels,
              activityOpen: ownSnap.activityOpen,
              pendingCount,
              updatedAt: ownSnap.updatedAt,
              deviceId,
              deviceName,
            }
          : undefined,
      });
    } catch {
      // Ignore
    }
  }

  private flushBeacon() {
    if (
      this.simulatedOffline ||
      !navigator.onLine ||
      !this.latestBeaconPayload ||
      typeof navigator.sendBeacon !== "function"
    ) {
      return;
    }
    navigator.sendBeacon(
      "/api/sync",
      new Blob([this.latestBeaconPayload], { type: "application/json" })
    );
  }

  private handlePageHide = () => {
    this.flushBeacon();
  };

  setSimulatedOffline(offline: boolean) {
    this.simulatedOffline = offline;
    void this.db.meta.put({ key: "simulatedOffline", value: offline });
    if (offline) {
      this.onStatusChange({ syncState: "offline", simulatedOffline: true });
      if (this.pollTimer) clearTimeout(this.pollTimer);
    } else {
      this.failureCount = 0;
      this.onStatusChange({
        simulatedOffline: false,
        syncState: navigator.onLine ? "idle" : "offline",
      });
      if (navigator.onLine) {
        void this.syncNow();
      }
    }
  }

  scheduleDebouncedSync() {
    if (this.destroyed || this.simulatedOffline) return;
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      void this.syncNow();
    }, 1000);
  }

  private async initAndSync() {
    const simMeta = await this.db.meta.get("simulatedOffline");
    if (simMeta?.value === true) {
      this.simulatedOffline = true;
      this.onStatusChange({ simulatedOffline: true, syncState: "offline" });
      return;
    }

    const identity = await getDeviceIdentity(this.db);
    this.onStatusChange({
      deviceId: identity.deviceId,
      deviceName: identity.deviceName,
    });

    if (!navigator.onLine) {
      this.onStatusChange({ syncState: "offline" });
      return;
    }

    await this.syncNow();
  }

  private handleOnline = () => {
    this.failureCount = 0;
    if (!this.simulatedOffline) {
      void this.syncNow();
    }
  };

  private handleOffline = () => {
    this.onStatusChange({ syncState: "offline" });
  };

  private handleVisibility = () => {
    if (document.visibilityState === "hidden") {
      this.flushBeacon();
      return;
    }
    if (
      document.visibilityState === "visible" &&
      navigator.onLine &&
      !this.simulatedOffline
    ) {
      void this.syncNow();
    }
  };

  private scheduleNextPoll() {
    if (this.destroyed) return;
    if (this.pollTimer) clearTimeout(this.pollTimer);

    if (this.simulatedOffline || !navigator.onLine) {
      return;
    }

    const delay =
      this.failureCount > 0
        ? Math.min(30_000, 2000 * Math.pow(2, this.failureCount - 1))
        : 3000;

    this.pollTimer = setTimeout(() => {
      if (document.visibilityState === "visible") {
        void this.syncNow();
      } else {
        this.scheduleNextPoll();
      }
    }, delay);
  }

  async syncNow(): Promise<void> {
    if (this.destroyed || this.inFlight) return;
    if (this.simulatedOffline || !navigator.onLine) {
      this.onStatusChange({ syncState: "offline" });
      return;
    }

    this.inFlight = true;
    this.onStatusChange({ syncState: "syncing" });

    try {
      const { deviceId, deviceName } = await getDeviceIdentity(this.db);
      const cursorMeta = await this.db.meta.get(`cursor:${this.appId}`);
      const cursor =
        typeof cursorMeta?.value === "number" ? cursorMeta.value : 0;

      const fieldRows = await this.db.fields
        .where("appId")
        .equals(this.appId)
        .toArray();

      const clientState: Client = {
        deviceId,
        cursor,
        fields: {},
      };

      for (const row of fieldRows) {
        clientState.fields[row.fieldId] = {
          value: (row.value ?? null) as Json,
          baseRev: row.baseRev,
          dirty: row.dirty,
          version: row.version,
          conflict: row.conflict
            ? {
                serverValue: (row.conflict.serverValue ?? null) as Json,
                serverRev: row.conflict.serverRev,
              }
            : undefined,
        };
      }

      const ops = pendingOps(clientState);
      const ownSnap = await getOwnSnapshot(this.db, this.appId);
      const pendingCount = fieldRows.filter((f) => f.dirty).length;

      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: this.appId,
          deviceId,
          deviceName,
          since: cursor,
          ops,
          snapshot: ownSnap
            ? {
                step: ownSnap.step,
                scrollByStep: ownSnap.scrollByStep,
                focusedFieldId: ownSnap.focusedFieldId,
                openPanels: ownSnap.openPanels,
                activityOpen: ownSnap.activityOpen,
                pendingCount,
                updatedAt: ownSnap.updatedAt,
                deviceId,
                deviceName,
              }
            : undefined,
        }),
      });

      if (res.status === 401) {
        this.onStatusChange({ syncState: "session_expired" });
        return;
      }

      if (!res.ok) {
        throw new Error(`Sync HTTP ${res.status}`);
      }

      const data = (await res.json()) as SyncApiResponse;

      // Re-read current Dexie fields inside transaction so concurrent typing is preserved
      await this.db.transaction(
        "rw",
        [this.db.fields, this.db.meta],
        async () => {
          const latestRows = await this.db.fields
            .where("appId")
            .equals(this.appId)
            .toArray();

          const latestClient: Client = {
            deviceId,
            cursor,
            fields: {},
          };

          for (const row of latestRows) {
            latestClient.fields[row.fieldId] = {
              value: (row.value ?? null) as Json,
              baseRev: row.baseRev,
              dirty: row.dirty,
              version: row.version,
              conflict: row.conflict
                ? {
                    serverValue: (row.conflict.serverValue ?? null) as Json,
                    serverRev: row.conflict.serverRev,
                  }
                : undefined,
            };
          }

          applyResults(latestClient, ops, data.results);
          applyRemote(latestClient, data.changes);

          for (const [fieldId, nextField] of Object.entries(
            latestClient.fields
          )) {
            await this.db.fields.put({
              appId: this.appId,
              fieldId,
              value: nextField.value,
              baseRev: nextField.baseRev,
              dirty: nextField.dirty,
              version: nextField.version,
              conflict: nextField.conflict,
              updatedAt: Date.now(),
            });
          }

          await this.db.meta.put({
            key: `cursor:${this.appId}`,
            value: Math.max(latestClient.cursor, data.seq),
          });
        }
      );

      this.failureCount = 0;
      this.onStatusChange({
        syncState: this.simulatedOffline ? "offline" : "idle",
        lastSyncAt: Date.now(),
        devices: data.devices,
        otherSnapshots: data.otherSnapshots,
      });
    } catch {
      this.failureCount += 1;
      this.onStatusChange({
        syncState:
          this.simulatedOffline || !navigator.onLine ? "offline" : "error",
      });
    } finally {
      this.inFlight = false;
      this.scheduleNextPoll();
    }
  }
}

export interface SyncStatusSnapshot {
  syncState: SyncState;
  simulatedOffline: boolean;
  pendingCount: number;
  conflictCount: number;
  lastSyncAt: number | null;
  deviceId: string;
  deviceName: string;
  devices: SyncDeviceInfo[];
  otherSnapshots: OtherDeviceSnapshot[];
}

export function useSyncEngine(
  db: CredoraLocalDb | null,
  appId: string | null
) {
  const [status, setStatus] = useState<Omit<
    SyncStatusSnapshot,
    "pendingCount" | "conflictCount"
  >>({
    syncState: "idle",
    simulatedOffline: false,
    lastSyncAt: null,
    deviceId: "",
    deviceName: "This device",
    devices: [],
    otherSnapshots: [],
  });

  const engineRef = useRef<SyncEngine | null>(null);

  const fields = useLiveQuery(
    async () => {
      if (!db || !appId) return [];
      return db.fields.where("appId").equals(appId).toArray();
    },
    [db, appId],
    []
  );

  const pendingCount = useMemo(
    () => fields.filter((f) => f.dirty).length,
    [fields]
  );
  const conflictCount = useMemo(
    () => fields.filter((f) => Boolean(f.conflict)).length,
    [fields]
  );
  const maxVersionSum = useMemo(
    () => fields.reduce((sum, f) => sum + f.version, 0),
    [fields]
  );

  useEffect(() => {
    if (!db || !appId) return;

    const engine = new SyncEngine(db, appId, (patch) => {
      setStatus((prev) => ({ ...prev, ...patch }));
    });
    engineRef.current = engine;
    engine.start();

    return () => {
      engine.stop();
      engineRef.current = null;
    };
  }, [db, appId]);

  // Trigger debounced sync when local edits bump versions, and keep beacon payload fresh
  useEffect(() => {
    if (engineRef.current) {
      void engineRef.current.prepareBeaconPayload();
    }
    if (pendingCount > 0 && engineRef.current) {
      engineRef.current.scheduleDebouncedSync();
    }
  }, [pendingCount, maxVersionSum]);

  const setSimulatedOffline = useCallback((offline: boolean) => {
    engineRef.current?.setSimulatedOffline(offline);
  }, []);

  const syncNow = useCallback(async () => {
    await engineRef.current?.syncNow();
  }, []);

  const renameDevice = useCallback(
    async (newName: string) => {
      if (!db) return;
      const trimmed = newName.trim();
      if (!trimmed) return;
      await db.meta.put({ key: "deviceName", value: trimmed });
      setStatus((prev) => ({ ...prev, deviceName: trimmed }));
      await engineRef.current?.syncNow();
    },
    [db]
  );

  const resolveFieldConflict = useCallback(
    async (
      fieldId: string,
      choice: "mine" | "theirs" | { custom: Json }
    ) => {
      if (!db || !appId) return;
      const row = await db.fields.get([appId, fieldId]);
      if (!row?.conflict) return;

      const tempClient: Client = {
        deviceId: status.deviceId || "local",
        cursor: 0,
        fields: {
          [fieldId]: {
            value: (row.value ?? null) as Json,
            baseRev: row.baseRev,
            dirty: row.dirty,
            version: row.version,
            conflict: {
              serverValue: (row.conflict.serverValue ?? null) as Json,
              serverRev: row.conflict.serverRev,
            },
          },
        },
      };

      resolveConflict(tempClient, fieldId, choice);
      const next = tempClient.fields[fieldId];
      if (!next) return;

      await db.fields.put({
        appId,
        fieldId,
        value: next.value,
        baseRev: next.baseRev,
        dirty: next.dirty,
        version: next.version,
        conflict: next.conflict,
        updatedAt: Date.now(),
      });

      await engineRef.current?.syncNow();
    },
    [db, appId, status.deviceId]
  );

  return {
    ...status,
    pendingCount,
    conflictCount,
    setSimulatedOffline,
    syncNow,
    renameDevice,
    resolveFieldConflict,
  };
}
