import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  activity,
  applicationFields,
  applications,
  uploads,
} from "@/db/schema";
import { getServerSession } from "@/lib/session";
import { computePermissions } from "@/lib/permissions";
import { evaluateDecision } from "@/lib/decision";

const uuidSchema = z.string().uuid();

export async function POST(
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

  try {
    const result = await db.transaction(async (tx) => {
      const [app] = await tx
        .select()
        .from(applications)
        .where(
          and(eq(applications.id, id), eq(applications.userId, session.user.id))
        )
        .for("update");

      if (!app) {
        return { error: "Application not found", status: 404 as const };
      }

      if (app.status === "submitted") {
        return {
          error: "Application is already submitted",
          status: 409 as const,
        };
      }

      const [fieldRows, uploadRows] = await Promise.all([
        tx
          .select()
          .from(applicationFields)
          .where(eq(applicationFields.applicationId, app.id)),
        tx.select().from(uploads).where(eq(uploads.applicationId, app.id)),
      ]);

      const fieldMap: Record<string, unknown> = {};
      for (const row of fieldRows) {
        fieldMap[row.fieldId] = row.value;
      }

      const permissions = computePermissions(
        fieldMap,
        uploadRows.map((u) => ({ slot: u.slot, status: u.status })),
        app.status,
        { isOnline: true, hasConflicts: false }
      );

      if (!permissions.canSubmit) {
        return {
          error: permissions.reasons[0] ?? "Application is not ready to submit",
          status: 400 as const,
          reasons: permissions.reasons,
        };
      }

      const randomDigits = crypto.randomInt(10000, 99999);
      const referenceNo = `CR-2026-${randomDigits}`;
      const decision = evaluateDecision(fieldMap);
      const submittedAt = new Date();

      const [updated] = await tx
        .update(applications)
        .set({
          status: "submitted",
          referenceNo,
          submittedAt,
          updatedAt: submittedAt,
          decision: decision as unknown as Record<string, unknown>,
        })
        .where(eq(applications.id, app.id))
        .returning();

      await tx.insert(activity).values({
        applicationId: app.id,
        deviceId: "server",
        type: "application_submitted",
        detail: {
          referenceNo,
          outcome: decision.outcome,
        },
      });

      return {
        status: 200 as const,
        application: updated,
        decision,
      };
    });

    if ("error" in result) {
      return NextResponse.json(
        { error: result.error, reasons: "reasons" in result ? result.reasons : undefined },
        { status: result.status }
      );
    }

    return NextResponse.json({
      application: result.application,
      decision: result.decision,
    });
  } catch (error) {
    console.error("Submit failed:", error);
    return NextResponse.json(
      { error: "Unable to submit application" },
      { status: 500 }
    );
  }
}
