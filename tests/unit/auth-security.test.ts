import { describe, expect, it } from "vitest";
import { auth } from "@/lib/auth";

describe("isDemo protection", () => {
  it("prevents isDemo from being set via public sign-up input", () => {
    const additionalFields = auth.options.user?.additionalFields;
    expect(additionalFields).toBeDefined();
    expect(additionalFields?.isDemo).toBeDefined();
    expect(additionalFields?.isDemo?.input).toBe(false);
    expect(additionalFields?.isDemo?.defaultValue).toBe(false);
  });
});
