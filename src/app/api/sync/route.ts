import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  activity,
  applicationFields,
  applications,
  deviceSnapshots,
  syncOps,
  uploads,
} from "@/db/schema";
import { getServerSession } from "@/lib/session";
import type { Json, OpResult, ServerField } from "@/lib/sync-core";
import {
  processSyncRequest,
  SyncHttpError,
  syncRequestSchema,
  type SyncTxContext,
} from "@/lib/sync-server";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = syncRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid sync payload",
      },
      { status: 400 }
    );
  }

  try {
    const response = await db.transaction(async (tx) => {
      const ctx: SyncTxContext = {
        async lockApplication(applicationId, userId) {
          const [row] = await tx
            .select({
              id: applications.id,
              status: applications.status,
              seq: applications.seq,
            })
            .from(applications)
            .where(
              and(
                eq(applications.id, applicationId),
                eq(applications.userId, userId)
              )
            )
            .for("update");
          return row ?? null;
        },

        async getSeenOp(opId, applicationId) {
          const [row] = await tx
            .select({ result: syncOps.result })
            .from(syncOps)
            .where(
              and(
                eq(syncOps.opId, opId),
                eq(syncOps.applicationId, applicationId)
              )
            );
          return (row?.result as OpResult | undefined) ?? null;
        },

        async saveSeenOp(opId, applicationId, deviceId, fieldId, result) {
          await tx
            .insert(syncOps)
            .values({
              opId,
              applicationId,
              deviceId,
              fieldId,
              result: result as unknown as Record<string, unknown>,
            })
            .onConflictDoNothing();
        },

        async getAllFields(applicationId) {
          const rows = await tx
            .select({
              fieldId: applicationFields.fieldId,
              value: applicationFields.value,
              rev: applicationFields.rev,
              seq: applicationFields.seq,
            })
            .from(applicationFields)
            .where(eq(applicationFields.applicationId, applicationId));

          const map: Record<string, ServerField> = {};
          for (const r of rows) {
            map[r.fieldId] = {
              value: (r.value ?? null) as Json,
              rev: r.rev,
              seq: r.seq,
            };
          }
          return map;
        },

        async upsertField(applicationId, fieldId, value, rev, seq, deviceId) {
          await tx
            .insert(applicationFields)
            .values({
              applicationId,
              fieldId,
              value,
              rev,
              seq,
              updatedByDevice: deviceId,
              updatedAt: new Date(),
            })
            .onConflictDoUpdate({
              target: [
                applicationFields.applicationId,
                applicationFields.fieldId,
              ],
              set: {
                value,
                rev,
                seq,
                updatedByDevice: deviceId,
                updatedAt: new Date(),
              },
            });
        },

        async updateApplicationSeq(applicationId, seq) {
          await tx
            .update(applications)
            .set({ seq, updatedAt: new Date() })
            .where(eq(applications.id, applicationId));
        },

        async upsertDeviceSnapshot(
          applicationId,
          deviceId,
          deviceName,
          snapshot
        ) {
          await tx
            .insert(deviceSnapshots)
            .values({
              applicationId,
              deviceId,
              deviceName,
              snapshot,
              lastSeenAt: new Date(),
            })
            .onConflictDoUpdate({
              target: [
                deviceSnapshots.applicationId,
                deviceSnapshots.deviceId,
              ],
              set: {
                deviceName,
                snapshot,
                lastSeenAt: new Date(),
              },
            });
        },

        async getDeviceSnapshots(applicationId) {
          const rows = await tx
            .select()
            .from(deviceSnapshots)
            .where(eq(deviceSnapshots.applicationId, applicationId));
          return rows.map((r) => ({
            deviceId: r.deviceId,
            deviceName: r.deviceName,
            snapshot: r.snapshot,
            lastSeenAt: r.lastSeenAt.toISOString(),
          }));
        },

        async getUploads(applicationId) {
          const rows = await tx
            .select({
              slot: uploads.slot,
              status: uploads.status,
            })
            .from(uploads)
            .where(eq(uploads.applicationId, applicationId));
          return rows;
        },

        async logActivity(applicationId, deviceId, type, detail) {
          await tx.insert(activity).values({
            applicationId,
            deviceId,
            type,
            detail,
          });
        },
      };

      return processSyncRequest(ctx, session.user.id, parsed.data);
    });

    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof SyncHttpError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }
    console.error("Sync endpoint failed:", error);
    return NextResponse.json(
      { error: "Unable to complete sync" },
      { status: 500 }
    );
  }
}
