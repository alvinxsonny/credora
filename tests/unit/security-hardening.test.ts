import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { clientEnvSchema } from "@/lib/env";

describe("security hardening", () => {
  it("keeps secrets out of clientEnvSchema", () => {
    const keys = Object.keys(clientEnvSchema.shape);
    expect(keys).toEqual(["NEXT_PUBLIC_APP_URL"]);
    for (const key of keys) {
      expect(key.startsWith("NEXT_PUBLIC_")).toBe(true);
    }
  });

  it("configures security headers in next.config.ts", () => {
    const cfg = fs.readFileSync(
      path.resolve(process.cwd(), "next.config.ts"),
      "utf8"
    );
    expect(cfg).toContain("X-Content-Type-Options");
    expect(cfg).toContain("X-Frame-Options");
    expect(cfg).toContain("Referrer-Policy");
    expect(cfg).toContain("Permissions-Policy");
  });

  it("never passes field values to activity logging in sync-server", () => {
    const syncServer = fs.readFileSync(
      path.resolve(process.cwd(), "src/lib/sync-server.ts"),
      "utf8"
    );
    expect(syncServer).toContain("fieldIds: appliedFieldIds");
    expect(syncServer).not.toMatch(/logActivity\([^;]*value/);
  });
});
