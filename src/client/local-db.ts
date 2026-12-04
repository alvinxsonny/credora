"use client";

import { Dexie, type EntityTable, type Table } from "dexie";
import type { StepNumber } from "@/lib/fields";

export interface LocalFieldRecord {
  appId: string;
  fieldId: string;
  value: unknown;
  baseRev: number;
  dirty: boolean;
  version: number;
  conflict?: { serverValue: unknown; serverRev: number };
  updatedAt: number;
}

export interface LocalSnapshotRecord {
  appId: string;
  deviceId: string;
  deviceName: string;
  step: StepNumber;
  scrollByStep: Record<string, number>;
  focusedFieldId: string | null;
  openPanels: Record<string, boolean>;
  activityOpen: boolean;
  pendingCount: number;
  updatedAt: number;
}

export interface LocalUploadRecord {
  key: string;
  appId: string;
  slot: "idProof" | "incomeProof";
  blob?: Blob;
  fileName: string;
  size: number;
  nextChunk: number;
  totalChunks: number;
  serverUploadId?: string;
  status: "uploading" | "complete";
  updatedAt: number;
}

export interface LocalActivityRecord {
  id?: number;
  appId: string;
  deviceId: string;
  type: string;
  detail: Record<string, unknown>;
  createdAt: number;
}

export interface LocalAppCacheRecord {
  id: string;
  status: "draft" | "submitted";
  referenceNo: string | null;
  seq: number;
  createdAt: string;
  updatedAt: string;
  submittedAt: string | null;
  decision?: Record<string, unknown> | null;
}

export interface LocalMetaRecord {
  key: string;
  value: unknown;
}

export type CredoraLocalDb = Dexie & {
  fields: Table<LocalFieldRecord, [string, string]>;
  snapshots: Table<LocalSnapshotRecord, [string, string]>;
  uploads: EntityTable<LocalUploadRecord, "key">;
  activity: EntityTable<LocalActivityRecord, "id">;
  appsCache: EntityTable<LocalAppCacheRecord, "id">;
  meta: EntityTable<LocalMetaRecord, "key">;
};

const dbCache = new Map<string, CredoraLocalDb>();

export function isIndexedDbAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return "indexedDB" in window && window.indexedDB !== null;
  } catch {
    return false;
  }
}

export function isQuotaExceededError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const name = (err as { name?: string }).name;
  return (
    name === "QuotaExceededError" ||
    name === "NS_ERROR_DOM_QUOTA_REACHED"
  );
}

export function getLocalDb(userId: string): CredoraLocalDb {
  const existing = dbCache.get(userId);
  if (existing) return existing;

  const db = new Dexie(`credora-${userId}`) as CredoraLocalDb;
  db.version(1).stores({
    fields: "[appId+fieldId], appId, dirty",
    snapshots: "[appId+deviceId], appId, updatedAt",
    uploads: "key, appId, slot",
    activity: "++id, appId, createdAt",
    appsCache: "id, updatedAt",
    meta: "key",
  });

  dbCache.set(userId, db);
  return db;
}

export async function clearUserLocalDb(userId: string): Promise<void> {
  const existing = dbCache.get(userId);
  if (existing) {
    existing.close();
    dbCache.delete(userId);
  }
  await Dexie.delete(`credora-${userId}`);
}

export function detectDefaultDeviceName(): string {
  if (typeof navigator === "undefined") return "Browser";
  const ua = navigator.userAgent;
  const browser = ua.includes("Firefox")
    ? "Firefox"
    : ua.includes("Edg")
      ? "Edge"
      : ua.includes("Chrome")
        ? "Chrome"
        : ua.includes("Safari")
          ? "Safari"
          : "Browser";

  const os = ua.includes("iPhone") || ua.includes("iPad")
    ? "iOS"
    : ua.includes("Android")
      ? "Android"
      : ua.includes("Mac")
        ? "macOS"
        : ua.includes("Windows")
          ? "Windows"
          : ua.includes("Linux")
            ? "Linux"
            : "Device";

  return `${browser} on ${os}`;
}

export async function getDeviceIdentity(
  db: CredoraLocalDb
): Promise<{ deviceId: string; deviceName: string }> {
  const idRecord = await db.meta.get("deviceId");
  let deviceId =
    typeof idRecord?.value === "string" ? idRecord.value : undefined;
  if (!deviceId) {
    deviceId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `dev-${Math.random().toString(36).slice(2, 11)}`;
    await db.meta.put({ key: "deviceId", value: deviceId });
  }

  const nameRecord = await db.meta.get("deviceName");
  let deviceName =
    typeof nameRecord?.value === "string" ? nameRecord.value : undefined;
  if (!deviceName) {
    deviceName = detectDefaultDeviceName();
    await db.meta.put({ key: "deviceName", value: deviceName });
  }

  return { deviceId, deviceName };
}
