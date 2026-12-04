import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  applicationFields,
  applications,
  deviceSnapshots,
  uploads,
} from "@/db/schema";
import { getServerSession } from "@/lib/session";
import { computePermissions } from "@/lib/permissions";

const uuidSchema = z.string().uuid();

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid application id" },
      { status: 400 }
    );
  }

  const [app] = await db
    .select()
    .from(applications)
    .where(and(eq(applications.id, id), eq(applications.userId, session.user.id)));

  if (!app) {
    return NextResponse.json(
      { error: "Application not found" },
      { status: 404 }
    );
  }

  const [fieldRows, uploadRows, snapshotRows] = await Promise.all([
    db
      .select()
      .from(applicationFields)
      .where(eq(applicationFields.applicationId, app.id)),
    db.select().from(uploads).where(eq(uploads.applicationId, app.id)),
    db
      .select()
      .from(deviceSnapshots)
      .where(eq(deviceSnapshots.applicationId, app.id)),
  ]);

  const fieldMap: Record<string, unknown> = {};
  for (const row of fieldRows) {
    fieldMap[row.fieldId] = row.value;
  }

  const permissions = computePermissions(
    fieldMap,
    uploadRows.map((u) => ({ slot: u.slot, status: u.status })),
    app.status,
    { isOnline: true }
  );

  return NextResponse.json({
    application: {
      id: app.id,
      status: app.status,
      referenceNo: app.referenceNo,
      seq: app.seq,
      createdAt: app.createdAt,
      updatedAt: app.updatedAt,
      submittedAt: app.submittedAt,
      decision: app.decision,
    },
    fields: fieldRows.map((f) => ({
      fieldId: f.fieldId,
      value: f.value,
      rev: f.rev,
      seq: f.seq,
      updatedAt: f.updatedAt,
    })),
    uploads: uploadRows.map((u) => ({
      id: u.id,
      slot: u.slot,
      fileName: u.fileName,
      sizeBytes: u.sizeBytes,
      totalChunks: u.totalChunks,
      receivedChunks: u.receivedChunks,
      status: u.status,
      updatedAt: u.updatedAt,
    })),
    permissions,
    snapshots: snapshotRows,
  });
}
