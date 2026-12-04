import { describe, expect, it } from "vitest";
import { createRateLimiter } from "@/lib/rate-limit";

describe("createRateLimiter", () => {
  it("allows up to maxRequests within the window and blocks after", () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 3 });
    const t0 = 1_000_000;

    expect(limiter.check("1.2.3.4", t0)).toMatchObject({
      allowed: true,
      remaining: 2,
    });
    expect(limiter.check("1.2.3.4", t0 + 100)).toMatchObject({
      allowed: true,
      remaining: 1,
    });
    expect(limiter.check("1.2.3.4", t0 + 200)).toMatchObject({
      allowed: true,
      remaining: 0,
    });
    expect(limiter.check("1.2.3.4", t0 + 300)).toMatchObject({
      allowed: false,
      remaining: 0,
    });
  });

  it("resets after the window elapses", () => {
    const limiter = createRateLimiter({ windowMs: 10_000, maxRequests: 1 });
    const t0 = 1_000_000;

    expect(limiter.check("1.2.3.4", t0).allowed).toBe(true);
    expect(limiter.check("1.2.3.4", t0 + 5_000).allowed).toBe(false);
    expect(limiter.check("1.2.3.4", t0 + 10_000).allowed).toBe(true);
  });

  it("tracks separate keys independently", () => {
    const limiter = createRateLimiter({ windowMs: 10_000, maxRequests: 1 });
    const t0 = 1_000_000;

    expect(limiter.check("10.0.0.1", t0).allowed).toBe(true);
    expect(limiter.check("10.0.0.2", t0).allowed).toBe(true);
    expect(limiter.check("10.0.0.1", t0 + 100).allowed).toBe(false);
  });
});
