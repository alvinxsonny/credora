"use client";

import { isQuotaExceededError, type CredoraLocalDb } from "./local-db";

export const UPLOAD_CHUNK_SIZE = 256 * 1024;
export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;

const activeUploads = new Set<string>();

export async function startOrResumeUpload(
  db: CredoraLocalDb,
  appId: string,
  slot: "idProof" | "incomeProof",
  file: File,
  isOnline: boolean
): Promise<void> {
  if (file.size <= 0 || file.size > MAX_UPLOAD_SIZE_BYTES) {
    throw new Error("File must be between 1 byte and 5 MB.");
  }

  const totalChunks = Math.ceil(file.size / UPLOAD_CHUNK_SIZE);
  const key = `${appId}:${slot}`;

  try {
    await db.uploads.put({
      key,
      appId,
      slot,
      blob: file,
      fileName: file.name,
      size: file.size,
      nextChunk: 0,
      totalChunks,
      status: "uploading",
      updatedAt: Date.now(),
    });
  } catch (err) {
    if (isQuotaExceededError(err)) {
      throw new Error(
        "Browser storage quota exceeded. Free up space or try a smaller file."
      );
    }
    throw err;
  }

  if (isOnline) {
    await resumeStoredUpload(db, appId, slot, isOnline);
  }
}

export async function resumeStoredUpload(
  db: CredoraLocalDb,
  appId: string,
  slot: "idProof" | "incomeProof",
  isOnline: boolean
): Promise<void> {
  const key = `${appId}:${slot}`;
  if (!isOnline || activeUploads.has(key)) return;

  const record = await db.uploads.get(key);
  if (!record || !record.blob || record.status === "complete") return;

  activeUploads.add(key);
  try {
    const initRes = await fetch(`/api/applications/${appId}/uploads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slot,
        fileName: record.fileName,
        sizeBytes: record.size,
        totalChunks: record.totalChunks,
      }),
    });

    if (!initRes.ok) {
      return;
    }

    const initData = (await initRes.json()) as {
      uploadId: string;
      receivedChunks: number[];
      status: "uploading" | "complete";
    };

    const received = new Set(initData.receivedChunks);
    await db.uploads.update(key, {
      serverUploadId: initData.uploadId,
      nextChunk: received.size,
      status: initData.status,
      updatedAt: Date.now(),
    });

    if (initData.status === "complete") return;

    for (let i = 0; i < record.totalChunks; i++) {
      if (received.has(i)) continue;
      if (!navigator.onLine) break;

      const start = i * UPLOAD_CHUNK_SIZE;
      const end = Math.min(record.size, start + UPLOAD_CHUNK_SIZE);
      const chunkBlob = record.blob.slice(start, end);

      const putRes = await fetch(
        `/api/uploads/${initData.uploadId}/chunks/${i}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/octet-stream" },
          body: chunkBlob,
        }
      );

      if (!putRes.ok) {
        break;
      }

      const putData = (await putRes.json()) as {
        receivedChunks: number[];
        status: "uploading" | "complete";
      };

      await db.uploads.update(key, {
        nextChunk: putData.receivedChunks.length,
        status: putData.status,
        updatedAt: Date.now(),
      });

      if (putData.status === "complete") break;
    }
  } finally {
    activeUploads.delete(key);
  }
}
