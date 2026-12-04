import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { activity, applicationFields, applications, user } from "@/db/schema";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";

const demoRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 5,
});

const DEMO_DEVICE_ID = "demo-seed";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = demoRateLimiter.check(ip);

  if (!limit.allowed) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((limit.resetAt - Date.now()) / 1000)
    );
    return NextResponse.json(
      {
        error:
          "Too many demo accounts created from this IP. Please try again shortly.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSec) },
      }
    );
  }

  const randomTag = crypto.randomBytes(4).toString("hex");
  const email = `demo-${randomTag}@credora.demo`;
  const password = crypto.randomBytes(12).toString("base64url");

  try {
    const created = await auth.api.signUpEmail({
      body: {
        name: "Aarav Mehta (Demo)",
        email,
        password,
      },
    });

    if (!created?.user?.id) {
      return NextResponse.json(
        { error: "Unable to initialize demo account." },
        { status: 500 }
      );
    }

    const userId = created.user.id;

    const applicationId = await db.transaction(async (tx) => {
      await tx.update(user).set({ isDemo: true }).where(eq(user.id, userId));

      const seedFields: Array<{ fieldId: string; value: unknown }> = [
        { fieldId: "personal.fullName", value: "Aarav Mehta" },
        { fieldId: "personal.dob", value: "1994-06-15" },
        { fieldId: "personal.pan", value: "ABCDE1234F" },
        { fieldId: "personal.email", value: email },
        { fieldId: "personal.phone", value: "9876543210" },
        { fieldId: "personal.city", value: "Bengaluru" },
        { fieldId: "work.employmentType", value: "salaried" },
        { fieldId: "work.employer", value: "Northstar Systems" },
        { fieldId: "work.monthlyIncome", value: 95000 },
        { fieldId: "work.existingEmis", value: 8000 },
        { fieldId: "work.yearsExperience", value: 5 },
      ];

      const [app] = await tx
        .insert(applications)
        .values({
          userId,
          status: "draft",
          seq: seedFields.length,
        })
        .returning({ id: applications.id });

      await tx.insert(applicationFields).values(
        seedFields.map((field, index) => ({
          applicationId: app.id,
          fieldId: field.fieldId,
          value: field.value,
          rev: 1,
          seq: index + 1,
          updatedByDevice: DEMO_DEVICE_ID,
        }))
      );

      await tx.insert(activity).values({
        applicationId: app.id,
        deviceId: DEMO_DEVICE_ID,
        type: "demo_seeded",
        detail: { fieldCount: seedFields.length },
      });

      return app.id;
    });

    return NextResponse.json({
      applicationId,
      credentials: { email, password },
    });
  } catch (error) {
    console.error("Demo start failed:", error);
    return NextResponse.json(
      { error: "Could not start demo session." },
      { status: 500 }
    );
  }
}
