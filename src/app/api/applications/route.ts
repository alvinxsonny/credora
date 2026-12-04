import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { applications } from "@/db/schema";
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
