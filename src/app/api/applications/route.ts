import { NextResponse } from "next/server";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { activity, applications, deviceSnapshots } from "@/db/schema";
import { getServerSession } from "@/lib/session";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await db
      .select({
        id: applications.id,
        status: applications.status,
        referenceNo: applications.referenceNo,
        seq: applications.seq,
        createdAt: applications.createdAt,
        updatedAt: applications.updatedAt,
        submittedAt: applications.submittedAt,
      })
      .from(applications)
      .where(eq(applications.userId, session.user.id))
      .orderBy(desc(applications.updatedAt));

    const appIds = rows.map((r) => r.id);
    const snapshotRows =
      appIds.length > 0
        ? await db
            .select()
            .from(deviceSnapshots)
            .where(inArray(deviceSnapshots.applicationId, appIds))
            .orderBy(desc(deviceSnapshots.lastSeenAt))
        : [];

    const enriched = rows.map((row) => {
      const latestSnap = snapshotRows.find(
        (s) =>
          s.applicationId === row.id && typeof s.snapshot?.step === "number"
      );
      return {
        ...row,
        latestSnapshot: latestSnap
          ? {
              deviceId: latestSnap.deviceId,
              deviceName: latestSnap.deviceName,
              snapshot: latestSnap.snapshot,
              lastSeenAt: latestSnap.lastSeenAt.toISOString(),
            }
          : null,
      };
    });

    return NextResponse.json({ applications: enriched });
  } catch {
    return NextResponse.json(
      { error: "Unable to load applications" },
      { status: 500 }
    );
  }
}

export async function POST() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const created = await db.transaction(async (tx) => {
    const [app] = await tx
      .insert(applications)
      .values({
        userId: session.user.id,
        status: "draft",
        seq: 0,
      })
      .returning({
        id: applications.id,
        status: applications.status,
        referenceNo: applications.referenceNo,
        seq: applications.seq,
        createdAt: applications.createdAt,
        updatedAt: applications.updatedAt,
        submittedAt: applications.submittedAt,
      });

    await tx.insert(activity).values({
      applicationId: app.id,
      deviceId: "server",
      type: "application_created",
      detail: {},
    });

    return app;
  });

  return NextResponse.json({ application: created }, { status: 201 });
}
