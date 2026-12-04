import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { activity, applications, uploads } from "@/db/schema";
import { getServerSession } from "@/lib/session";

const CHUNK_SIZE = 256 * 1024;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const initUploadSchema = z.object({
  slot: z.enum(["idProof", "incomeProof"]),
  fileName: z.string().trim().min(1).max(255),
  sizeBytes: z.number().int().min(1).max(MAX_FILE_SIZE),
  totalChunks: z.number().int().min(1).max(25),
});

export async function POST(
  request: Request,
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = initUploadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid upload metadata" },
      { status: 400 }
    );
  }

  const expectedChunks = Math.ceil(parsed.data.sizeBytes / CHUNK_SIZE);
  if (parsed.data.totalChunks !== expectedChunks) {
    return NextResponse.json(
      { error: "totalChunks does not match 256 KB chunk size" },
      { status: 400 }
    );
  }

  const [app] = await db
    .select({ id: applications.id, status: applications.status })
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

  if (app.status === "submitted") {
    return NextResponse.json(
      { error: "Application is already submitted" },
      { status: 409 }
    );
  }

  const [existing] = await db
    .select()
    .from(uploads)
    .where(
      and(
        eq(uploads.applicationId, app.id),
        eq(uploads.slot, parsed.data.slot)
      )
    );

  if (
    existing &&
    existing.fileName === parsed.data.fileName &&
    existing.sizeBytes === parsed.data.sizeBytes
  ) {
    return NextResponse.json({
      uploadId: existing.id,
      receivedChunks: existing.receivedChunks.map((c) => c.index),
      status: existing.status,
    });
  }

  if (existing) {
    await db.delete(uploads).where(eq(uploads.id, existing.id));
  }

  const [created] = await db
    .insert(uploads)
    .values({
      applicationId: app.id,
      slot: parsed.data.slot,
      fileName: parsed.data.fileName,
      sizeBytes: parsed.data.sizeBytes,
      totalChunks: parsed.data.totalChunks,
      receivedChunks: [],
      status: "uploading",
    })
    .returning();

  await db.insert(activity).values({
    applicationId: app.id,
    deviceId: "client",
    type: "upload_started",
    detail: { slot: parsed.data.slot, totalChunks: parsed.data.totalChunks },
  });

  return NextResponse.json({
    uploadId: created.id,
    receivedChunks: [] as number[],
    status: created.status,
  });
}
