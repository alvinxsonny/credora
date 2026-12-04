import { describe, expect, it } from "vitest";
import { parseClientEnv, parseServerEnv } from "@/lib/env";

describe("env validation", () => {
  it("parses valid client env with default", () => {
    const env = parseClientEnv({});
    expect(env.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
  });

  it("parses valid server env", () => {
    const env = parseServerEnv({
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      BETTER_AUTH_URL: "http://localhost:3000",
      BETTER_AUTH_SECRET: "a".repeat(32),
      DATABASE_URL: "postgresql://localhost:5432/credora_test",
      DATABASE_URL_UNPOOLED: "postgresql://localhost:5432/credora_test",
      GOOGLE_CLIENT_ID: "test-client-id.apps.googleusercontent.com",
      GOOGLE_CLIENT_SECRET: "test-client-secret",
    });

    expect(env.BETTER_AUTH_SECRET).toHaveLength(32);
  });

  it("rejects missing required server env vars", () => {
    expect(() => parseServerEnv({})).toThrow();
  });
});
