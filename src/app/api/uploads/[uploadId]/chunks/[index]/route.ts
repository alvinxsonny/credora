import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { activity, applications, uploads } from "@/db/schema";
import { getServerSession } from "@/lib/session";

const CHUNK_ARTIFICIAL_DELAY_MS = 180;
const MAX_CHUNK_BYTES = 256 * 1024 + 1024;

export async function PUT(
  request: Request,
  context: { params: Promise<{ uploadId: string; index: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { uploadId, index: indexStr } = await context.params;
  if (!z.string().uuid().safeParse(uploadId).success) {
    return NextResponse.json({ error: "Invalid uploadId" }, { status: 400 });
  }

  const index = Number(indexStr);
  if (!Number.isInteger(index) || index < 0) {
    return NextResponse.json({ error: "Invalid chunk index" }, { status: 400 });
  }

  const buf = Buffer.from(await request.arrayBuffer());
  if (buf.byteLength === 0 || buf.byteLength > MAX_CHUNK_BYTES) {
    return NextResponse.json(
      { error: "Chunk size out of allowed bounds" },
      { status: 400 }
    );
  }

  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");

  if (CHUNK_ARTIFICIAL_DELAY_MS > 0) {
    await new Promise((resolve) =>
      setTimeout(resolve, CHUNK_ARTIFICIAL_DELAY_MS)
    );
  }

  const result = await db.transaction(async (tx) => {
    const [upload] = await tx
      .select()
      .from(uploads)
      .where(eq(uploads.id, uploadId))
      .for("update");

    if (!upload) {
      return { error: "Upload not found", status: 404 as const };
    }

    const [app] = await tx
      .select({ id: applications.id, status: applications.status })
      .from(applications)
      .where(
        and(
          eq(applications.id, upload.applicationId),
          eq(applications.userId, session.user.id)
        )
      );

    if (!app) {
      return { error: "Forbidden", status: 403 as const };
    }

    if (index >= upload.totalChunks) {
      return { error: "Chunk index out of range", status: 400 as const };
    }

    const existing = upload.receivedChunks ?? [];
    const alreadyHas = existing.some((c) => c.index === index);
    const nextChunks = alreadyHas
      ? existing
      : [...existing, { index, sha256 }].sort((a, b) => a.index - b.index);

    const nextStatus: "uploading" | "complete" =
      nextChunks.length >= upload.totalChunks ? "complete" : "uploading";

    await tx
      .update(uploads)
      .set({
        receivedChunks: nextChunks,
        status: nextStatus,
        updatedAt: new Date(),
      })
      .where(eq(uploads.id, upload.id));

    if (nextStatus === "complete" && upload.status !== "complete") {
      await tx.insert(activity).values({
        applicationId: upload.applicationId,
        deviceId: "client",
        type: "upload_completed",
        detail: { slot: upload.slot, totalChunks: upload.totalChunks },
      });
    }

    return {
      status: 200 as const,
      uploadId: upload.id,
      receivedChunks: nextChunks.map((c) => c.index),
      uploadStatus: nextStatus,
    };
  });

  if ("error" in result) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status }
    );
  }

  return NextResponse.json({
    uploadId: result.uploadId,
    receivedChunks: result.receivedChunks,
    status: result.uploadStatus,
  });
}
