import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { activity, applications } from "@/db/schema";
import { getServerSession } from "@/lib/session";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid application id" },
      { status: 400 }
    );
  }

  const [app] = await db
    .select({ id: applications.id })
    .from(applications)
    .where(
      and(eq(applications.id, id), eq(applications.userId, session.user.id))
    );

  if (!app) {
    return NextResponse.json(
      { error: "Application not found" },
      { status: 404 }
    );
  }

  const rows = await db
    .select({
      id: activity.id,
      deviceId: activity.deviceId,
      type: activity.type,
      detail: activity.detail,
      createdAt: activity.createdAt,
    })
    .from(activity)
    .where(eq(activity.applicationId, app.id))
    .orderBy(desc(activity.createdAt))
    .limit(50);

  return NextResponse.json({ activity: rows });
}
