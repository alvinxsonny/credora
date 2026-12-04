import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { activity, applications } from "@/db/schema";
import { getServerSession } from "@/lib/session";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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

  return NextResponse.json({ applications: rows });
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
