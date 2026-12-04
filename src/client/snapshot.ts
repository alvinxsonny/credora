"use client";

import type { StepNumber } from "@/lib/fields";
import {
  getDeviceIdentity,
  type CredoraLocalDb,
  type LocalSnapshotRecord,
} from "./local-db";

export interface SnapshotPatch {
  step?: StepNumber;
  scrollByStep?: Record<string, number>;
  focusedFieldId?: string | null;
  openPanels?: Record<string, boolean>;
  activityOpen?: boolean;
  pendingCount?: number;
}

const pendingTimers = new Map<string, ReturnType<typeof setTimeout>>();
const writeQueues = new Map<string, Promise<void>>();

export function saveSnapshotNow(
  db: CredoraLocalDb,
  appId: string,
  patch: SnapshotPatch
): Promise<void> {
  const key = `${db.name}:${appId}`;
  const pending = pendingTimers.get(key);
  if (pending) {
    clearTimeout(pending);
    pendingTimers.delete(key);
  }

  const prev = writeQueues.get(key) ?? Promise.resolve();
  const nextWrite = prev
    .catch(() => undefined)
    .then(async () => {
      const { deviceId, deviceName } = await getDeviceIdentity(db);
      const existing = await db.snapshots.get([appId, deviceId]);

      const next: LocalSnapshotRecord = {
        appId,
        deviceId,
        deviceName,
        step: patch.step ?? existing?.step ?? 1,
        scrollByStep: patch.scrollByStep
          ? { ...(existing?.scrollByStep ?? {}), ...patch.scrollByStep }
          : (existing?.scrollByStep ?? {}),
        focusedFieldId:
          patch.focusedFieldId !== undefined
            ? patch.focusedFieldId
            : (existing?.focusedFieldId ?? null),
        openPanels: patch.openPanels
          ? { ...(existing?.openPanels ?? {}), ...patch.openPanels }
          : (existing?.openPanels ?? {}),
        activityOpen:
          patch.activityOpen !== undefined
            ? patch.activityOpen
            : (existing?.activityOpen ?? false),
        pendingCount:
          patch.pendingCount !== undefined
            ? patch.pendingCount
            : (existing?.pendingCount ?? 0),
        updatedAt: Date.now(),
      };

      await db.snapshots.put(next);
    });

  writeQueues.set(key, nextWrite);
  return nextWrite;
}

export function saveSnapshotDebounced(
  db: CredoraLocalDb,
  appId: string,
  patch: SnapshotPatch,
  delayMs: number = 300
): void {
  const key = `${db.name}:${appId}`;
  const prev = pendingTimers.get(key);
  if (prev) clearTimeout(prev);

  const timer = setTimeout(() => {
    pendingTimers.delete(key);
    void saveSnapshotNow(db, appId, patch);
  }, delayMs);

  pendingTimers.set(key, timer);
}

export async function getOwnSnapshot(
  db: CredoraLocalDb,
  appId: string
): Promise<LocalSnapshotRecord | undefined> {
  const { deviceId } = await getDeviceIdentity(db);
  return db.snapshots.get([appId, deviceId]);
}

export function restoreScrollAndFocus(snapshot: LocalSnapshotRecord): void {
  if (typeof window === "undefined") return;

  const scrollY = snapshot.scrollByStep[String(snapshot.step)] ?? 0;
  requestAnimationFrame(() => {
    window.scrollTo({ top: scrollY, behavior: "instant" as ScrollBehavior });

    if (snapshot.focusedFieldId) {
      const el = document.querySelector<HTMLElement>(
        `[data-field-id="${CSS.escape(snapshot.focusedFieldId)}"]`
      );
      if (el) {
        el.focus({ preventScroll: true });
        if (
          el instanceof HTMLInputElement &&
          (el.type === "text" ||
            el.type === "email" ||
            el.type === "tel" ||
            el.type === "search")
        ) {
          const len = el.value.length;
          try {
            el.setSelectionRange(len, len);
          } catch {
            // Some input types do not support setSelectionRange
          }
        }
      }
    }
  });
}
