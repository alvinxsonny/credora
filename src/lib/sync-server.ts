import { z } from "zod";
import { isValidFieldId } from "./fields";
import { computePermissions, type UploadStatusInfo } from "./permissions";
import {
  decideOp,
  type Json,
  type Op,
  type OpResult,
  type ServerField,
} from "./sync-core";

export const MAX_SYNC_OPS = 200;
export const MAX_FIELD_VALUE_BYTES = 4096;

export const syncSnapshotSchema = z.object({
  step: z.number().int().min(1).max(5),
  scrollByStep: z.record(z.string(), z.number()).default({}),
  focusedFieldId: z.string().nullable().default(null),
  openPanels: z.record(z.string(), z.boolean()).default({}),
  activityOpen: z.boolean().default(false),
  pendingCount: z.number().int().min(0).default(0),
  updatedAt: z.number().finite(),
  deviceId: z.string().min(1).max(120),
  deviceName: z.string().min(1).max(120),
});

export const syncOpSchema = z.object({
  opId: z.string().min(1).max(200),
  fieldId: z.string().min(1).max(100),
  value: z.unknown(),
  baseRev: z.number().int().min(0),
});

export const syncRequestSchema = z.object({
  applicationId: z.string().uuid(),
  deviceId: z.string().min(1).max(120),
  deviceName: z.string().min(1).max(120),
  since: z.number().int().min(0).default(0),
  ops: z.array(syncOpSchema).max(MAX_SYNC_OPS).default([]),
  snapshot: syncSnapshotSchema.optional(),
});

export type SyncRequestInput = z.infer<typeof syncRequestSchema>;

export interface DeviceSnapshotRow {
  deviceId: string;
  deviceName: string;
  snapshot: Record<string, unknown>;
  lastSeenAt: string;
}

export interface SyncTxContext {
  lockApplication: (
    applicationId: string,
    userId: string
  ) => Promise<{ id: string; status: "draft" | "submitted"; seq: number } | null>;
  getSeenOp: (opId: string, applicationId: string) => Promise<OpResult | null>;
  saveSeenOp: (
    opId: string,
    applicationId: string,
    deviceId: string,
    fieldId: string,
    result: OpResult
  ) => Promise<void>;
  getAllFields: (
    applicationId: string
  ) => Promise<Record<string, ServerField>>;
  upsertField: (
    applicationId: string,
    fieldId: string,
    value: Json,
    rev: number,
    seq: number,
    deviceId: string
  ) => Promise<void>;
  updateApplicationSeq: (applicationId: string, seq: number) => Promise<void>;
  upsertDeviceSnapshot: (
    applicationId: string,
    deviceId: string,
    deviceName: string,
    snapshot: Record<string, unknown>
  ) => Promise<void>;
  getDeviceSnapshots: (applicationId: string) => Promise<DeviceSnapshotRow[]>;
  getUploads: (applicationId: string) => Promise<UploadStatusInfo[]>;
  logActivity: (
    applicationId: string,
    deviceId: string,
    type: string,
    detail: Record<string, unknown>
  ) => Promise<void>;
}

export class SyncHttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function validateSyncOps(ops: SyncRequestInput["ops"]): Op[] {
  const validated: Op[] = [];
  for (const op of ops) {
    if (!isValidFieldId(op.fieldId)) {
      throw new SyncHttpError(400, `Unknown fieldId: ${op.fieldId}`);
    }
    const serialized = JSON.stringify(op.value ?? null);
    if (serialized === undefined) {
      throw new SyncHttpError(400, `Invalid JSON value for ${op.fieldId}`);
    }
    if (Buffer.byteLength(serialized, "utf8") > MAX_FIELD_VALUE_BYTES) {
      throw new SyncHttpError(
        400,
        `Value for ${op.fieldId} exceeds 4 KB limit`
      );
    }
    validated.push({
      opId: op.opId,
      fieldId: op.fieldId,
      value: (op.value ?? null) as Json,
      baseRev: op.baseRev,
    });
  }
  return validated;
}

export async function processSyncRequest(
  tx: SyncTxContext,
  userId: string,
  input: SyncRequestInput
) {
  const ops = validateSyncOps(input.ops);

  const app = await tx.lockApplication(input.applicationId, userId);
  if (!app) {
    throw new SyncHttpError(404, "Application not found");
  }

  if (app.status === "submitted" && ops.length > 0) {
    throw new SyncHttpError(
      409,
      "Submitted applications are read-only and cannot accept edits"
    );
  }

  const fields = await tx.getAllFields(app.id);
  let currentSeq = app.seq;
  const results: OpResult[] = [];
  const appliedFieldIds: string[] = [];
  const conflictFieldIds: string[] = [];

  for (const op of ops) {
    const seen = await tx.getSeenOp(op.opId, app.id);
    if (seen) {
      results.push(seen);
      continue;
    }

    const cur = fields[op.fieldId];
    const decision = decideOp(cur, op);
    if (decision.nextField) {
      currentSeq += 1;
      fields[op.fieldId] = {
        value: decision.nextField.value,
        rev: decision.nextField.rev,
        seq: currentSeq,
      };
      await tx.upsertField(
        app.id,
        op.fieldId,
        decision.nextField.value,
        decision.nextField.rev,
        currentSeq,
        input.deviceId
      );
      appliedFieldIds.push(op.fieldId);
    } else if (decision.result.status === "conflict") {
      conflictFieldIds.push(op.fieldId);
    }

    await tx.saveSeenOp(
      op.opId,
      app.id,
      input.deviceId,
      op.fieldId,
      decision.result
    );
    results.push(decision.result);
  }

  if (currentSeq !== app.seq) {
    await tx.updateApplicationSeq(app.id, currentSeq);
  }

  if (input.snapshot) {
    await tx.upsertDeviceSnapshot(
      app.id,
      input.deviceId,
      input.deviceName,
      input.snapshot as unknown as Record<string, unknown>
    );
  } else {
    // Heartbeat even when no snapshot body was included
    const existingSnapshots = await tx.getDeviceSnapshots(app.id);
    const own = existingSnapshots.find((s) => s.deviceId === input.deviceId);
    await tx.upsertDeviceSnapshot(
      app.id,
      input.deviceId,
      input.deviceName,
      own?.snapshot ?? {}
    );
  }

  if (appliedFieldIds.length > 0) {
    await tx.logActivity(app.id, input.deviceId, "fields_synced", {
      fieldIds: appliedFieldIds,
      count: appliedFieldIds.length,
    });
  }
  if (conflictFieldIds.length > 0) {
    await tx.logActivity(app.id, input.deviceId, "conflict_detected", {
      fieldIds: conflictFieldIds,
      count: conflictFieldIds.length,
    });
  }

  const changes = Object.entries(fields)
    .filter(([, f]) => f.seq > input.since)
    .map(([fieldId, f]) => ({
      fieldId,
      value: f.value,
      rev: f.rev,
      seq: f.seq,
    }));

  const fieldValueMap: Record<string, unknown> = {};
  for (const [k, f] of Object.entries(fields)) {
    fieldValueMap[k] = f.value;
  }

  const uploads = await tx.getUploads(app.id);
  const permissions = computePermissions(fieldValueMap, uploads, app.status, {
    isOnline: true,
    hasConflicts: conflictFieldIds.length > 0,
  });

  const allSnapshots = await tx.getDeviceSnapshots(app.id);
  const devices = allSnapshots.map((s) => ({
    deviceId: s.deviceId,
    deviceName: s.deviceName,
    lastSeenAt: s.lastSeenAt,
  }));
  const otherSnapshots = allSnapshots.filter(
    (s) =>
      s.deviceId !== input.deviceId &&
      typeof s.snapshot?.step === "number"
  );

  return {
    results,
    changes,
    seq: currentSeq,
    permissions,
    devices,
    otherSnapshots,
  };
}
