import { describe, expect, it } from "vitest";
import {
  processSyncRequest,
  SyncHttpError,
  type SyncTxContext,
} from "@/lib/sync-server";
import type { Json, OpResult, ServerField } from "@/lib/sync-core";

function createInMemorySyncHarness(ownerId: string, appId: string) {
  let seq = 0;
  const fields: Record<string, ServerField> = {};
  const seenOps = new Map<string, OpResult>();
  const snapshots = new Map<
    string,
    { deviceId: string; deviceName: string; snapshot: Record<string, unknown>; lastSeenAt: string }
  >();
  const activityLog: Array<{ type: string; detail: Record<string, unknown> }> = [];

  const ctx: SyncTxContext = {
    async lockApplication(applicationId, userId) {
      if (applicationId !== appId || userId !== ownerId) return null;
      return { id: appId, status: "draft", seq };
    },
    async getSeenOp(opId) {
      return seenOps.get(opId) ?? null;
    },
    async saveSeenOp(opId, _appId, _devId, _fieldId, result) {
      seenOps.set(opId, result);
    },
    async getAllFields() {
      return { ...fields };
    },
    async upsertField(_appId, fieldId, value, rev, fieldSeq) {
      fields[fieldId] = { value, rev, seq: fieldSeq };
    },
    async updateApplicationSeq(_appId, nextSeq) {
      seq = nextSeq;
    },
    async upsertDeviceSnapshot(_appId, deviceId, deviceName, snapshot) {
      snapshots.set(deviceId, {
        deviceId,
        deviceName,
        snapshot,
        lastSeenAt: new Date().toISOString(),
      });
    },
    async getDeviceSnapshots() {
      return Array.from(snapshots.values());
    },
    async getUploads() {
      return [];
    },
    async logActivity(_appId, _devId, type, detail) {
      activityLog.push({ type, detail });
    },
  };

  return { ctx, fields, activityLog };
}

const APP_ID = "11111111-1111-4111-8111-111111111111";

describe("sync endpoint logic", () => {
  it("applies ops, handles idempotent retries, noops, and conflicts", async () => {
    const { ctx, activityLog } = createInMemorySyncHarness("user-1", APP_ID);

    const first = await processSyncRequest(ctx, "user-1", {
      applicationId: APP_ID,
      deviceId: "dev-a",
      deviceName: "Chrome on macOS",
      since: 0,
      ops: [
        {
          opId: "dev-a:personal.city:1",
          fieldId: "personal.city",
          value: "Bengaluru",
          baseRev: 0,
        },
      ],
    });

    expect(first.results[0]).toEqual({
      opId: "dev-a:personal.city:1",
      status: "applied",
      rev: 1,
    });
    expect(first.seq).toBe(1);
    expect(JSON.stringify(activityLog)).not.toContain("Bengaluru");

    // Idempotent retry
    const retry = await processSyncRequest(ctx, "user-1", {
      applicationId: APP_ID,
      deviceId: "dev-a",
      deviceName: "Chrome on macOS",
      since: 0,
      ops: [
        {
          opId: "dev-a:personal.city:1",
          fieldId: "personal.city",
          value: "Bengaluru",
          baseRev: 0,
        },
      ],
    });
    expect(retry.results[0]).toEqual({
      opId: "dev-a:personal.city:1",
      status: "applied",
      rev: 1,
    });
    expect(retry.seq).toBe(1);

    // Identical edit from another device is noop
    const noop = await processSyncRequest(ctx, "user-1", {
      applicationId: APP_ID,
      deviceId: "dev-b",
      deviceName: "Safari on iOS",
      since: 0,
      ops: [
        {
          opId: "dev-b:personal.city:1",
          fieldId: "personal.city",
          value: "Bengaluru",
          baseRev: 0,
        },
      ],
    });
    expect(noop.results[0]).toEqual({
      opId: "dev-b:personal.city:1",
      status: "noop",
      rev: 1,
    });

    // Stale baseRev with different value is conflict
    const conflict = await processSyncRequest(ctx, "user-1", {
      applicationId: APP_ID,
      deviceId: "dev-b",
      deviceName: "Safari on iOS",
      since: 1,
      ops: [
        {
          opId: "dev-b:personal.city:2",
          fieldId: "personal.city",
          value: "Mumbai",
          baseRev: 0,
        },
      ],
    });
    expect(conflict.results[0]).toEqual({
      opId: "dev-b:personal.city:2",
      status: "conflict",
      serverValue: "Bengaluru",
      serverRev: 1,
    });
  });

  it("rejects unknown fields, oversized values, and unauthorized users", async () => {
    const { ctx } = createInMemorySyncHarness("user-1", APP_ID);

    await expect(
      processSyncRequest(ctx, "user-1", {
        applicationId: APP_ID,
        deviceId: "dev-a",
        deviceName: "Chrome",
        since: 0,
        ops: [
          {
            opId: "op-1",
            fieldId: "unknown.secretField",
            value: "x" as Json,
            baseRev: 0,
          },
        ],
      })
    ).rejects.toThrowError(SyncHttpError);

    await expect(
      processSyncRequest(ctx, "user-1", {
        applicationId: APP_ID,
        deviceId: "dev-a",
        deviceName: "Chrome",
        since: 0,
        ops: [
          {
            opId: "op-2",
            fieldId: "loan.purpose",
            value: "a".repeat(5000),
            baseRev: 0,
          },
        ],
      })
    ).rejects.toThrowError(SyncHttpError);

    await expect(
      processSyncRequest(ctx, "other-user", {
        applicationId: APP_ID,
        deviceId: "dev-a",
        deviceName: "Chrome",
        since: 0,
        ops: [],
      })
    ).rejects.toThrowError(SyncHttpError);
  });
});
