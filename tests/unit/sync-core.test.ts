import { describe, expect, it } from "vitest";
import {
  applyOp,
  applyRemote,
  applyResults,
  changesSince,
  edit,
  newClient,
  newServer,
  pendingOps,
  resolveConflict,
  syncOnce,
} from "@/lib/sync-core";

describe("sync-core (Section 6.4)", () => {
  it("1. different fields edited offline on two devices merge cleanly", () => {
    const server = newServer();
    const devA = newClient("dev-a");
    const devB = newClient("dev-b");

    edit(devA, "personal.fullName", "Aarav Mehta");
    edit(devB, "work.monthlyIncome", 95000);

    syncOnce(devA, server);
    syncOnce(devB, server);
    syncOnce(devA, server);

    expect(devA.fields["personal.fullName"]?.value).toBe("Aarav Mehta");
    expect(devA.fields["work.monthlyIncome"]?.value).toBe(95000);
    expect(devB.fields["personal.fullName"]?.value).toBe("Aarav Mehta");
    expect(devB.fields["work.monthlyIncome"]?.value).toBe(95000);
  });

  it("2. same field from same base: first wins, second gets conflict, ops blocked until resolved, mine applies at next rev", () => {
    const server = newServer();
    const devA = newClient("dev-a");
    const devB = newClient("dev-b");

    edit(devA, "work.monthlyIncome", 90000);
    edit(devB, "work.monthlyIncome", 110000);

    syncOnce(devA, server);
    syncOnce(devB, server);

    expect(devB.fields["work.monthlyIncome"]?.conflict).toEqual({
      serverValue: 90000,
      serverRev: 1,
    });
    expect(pendingOps(devB)).toEqual([]);

    resolveConflict(devB, "work.monthlyIncome", "mine");
    expect(pendingOps(devB)).toHaveLength(1);
    syncOnce(devB, server);

    expect(server.fields["work.monthlyIncome"]?.value).toBe(110000);
    expect(server.fields["work.monthlyIncome"]?.rev).toBe(2);
    expect(devB.fields["work.monthlyIncome"]?.conflict).toBeUndefined();
    expect(devB.fields["work.monthlyIncome"]?.dirty).toBe(false);
  });

  it("3. resolves theirs and custom", () => {
    const server = newServer();
    const devA = newClient("dev-a");
    const devB = newClient("dev-b");

    edit(devA, "loan.amount", 500000);
    edit(devB, "loan.amount", 700000);
    syncOnce(devA, server);
    syncOnce(devB, server);

    resolveConflict(devB, "loan.amount", "theirs");
    expect(devB.fields["loan.amount"]?.value).toBe(500000);
    expect(devB.fields["loan.amount"]?.dirty).toBe(false);
    expect(devB.fields["loan.amount"]?.conflict).toBeUndefined();

    // Now test custom resolution
    edit(devA, "loan.amount", 600000);
    edit(devB, "loan.amount", 800000);
    syncOnce(devA, server);
    syncOnce(devB, server);

    resolveConflict(devB, "loan.amount", { custom: 650000 });
    syncOnce(devB, server);
    expect(server.fields["loan.amount"]?.value).toBe(650000);
    expect(server.fields["loan.amount"]?.rev).toBe(3);
  });

  it("4. lost response followed by retry does not double-apply or create false conflict", () => {
    const server = newServer();
    const devA = newClient("dev-a");

    edit(devA, "personal.city", "Bengaluru");
    syncOnce(devA, server, { dropResponse: true });

    expect(server.fields["personal.city"]?.rev).toBe(1);
    expect(devA.fields["personal.city"]?.dirty).toBe(true);

    // Retry the exact same op
    syncOnce(devA, server);
    expect(server.fields["personal.city"]?.rev).toBe(1);
    expect(devA.fields["personal.city"]?.dirty).toBe(false);
    expect(devA.fields["personal.city"]?.baseRev).toBe(1);
    expect(devA.fields["personal.city"]?.conflict).toBeUndefined();
  });

  it("5. identical edits on both devices are a no-op, not a conflict", () => {
    const server = newServer();
    const devA = newClient("dev-a");
    const devB = newClient("dev-b");

    edit(devA, "personal.city", "Pune");
    edit(devB, "personal.city", "Pune");

    syncOnce(devA, server);
    syncOnce(devB, server);

    expect(devB.fields["personal.city"]?.conflict).toBeUndefined();
    expect(devB.fields["personal.city"]?.dirty).toBe(false);
    expect(devB.fields["personal.city"]?.baseRev).toBe(1);
  });

  it("6. remote change arriving while local edit is dirty flags conflict before pushing and keeps local value", () => {
    const server = newServer();
    const devA = newClient("dev-a");
    const devB = newClient("dev-b");

    edit(devA, "work.employer", "Acme Corp");
    syncOnce(devA, server);

    edit(devB, "work.employer", "Beta Labs");
    applyRemote(devB, changesSince(server, devB.cursor));

    expect(devB.fields["work.employer"]?.value).toBe("Beta Labs");
    expect(devB.fields["work.employer"]?.conflict).toEqual({
      serverValue: "Acme Corp",
      serverRev: 1,
    });
    expect(pendingOps(devB)).toEqual([]);
  });

  it("7. typing continues while an op is in flight: stays dirty on new base and next sync sends latest value", () => {
    const server = newServer();
    const devA = newClient("dev-a");

    edit(devA, "loan.purpose", "Home");
    const inFlightOps = pendingOps(devA);
    const results = inFlightOps.map((op) => applyOp(server, op));

    // User keeps typing while request is in flight
    edit(devA, "loan.purpose", "Home renovation");

    applyResults(devA, inFlightOps, results);
    expect(devA.fields["loan.purpose"]?.baseRev).toBe(1);
    expect(devA.fields["loan.purpose"]?.dirty).toBe(true);
    expect(devA.fields["loan.purpose"]?.value).toBe("Home renovation");

    syncOnce(devA, server);
    expect(server.fields["loan.purpose"]?.value).toBe("Home renovation");
    expect(server.fields["loan.purpose"]?.rev).toBe(2);
    expect(devA.fields["loan.purpose"]?.dirty).toBe(false);
  });

  it("8. brand-new device pulls everything", () => {
    const server = newServer();
    const devA = newClient("dev-a");
    edit(devA, "personal.fullName", "Aarav Mehta");
    edit(devA, "loan.amount", 500000);
    syncOnce(devA, server);

    const devB = newClient("dev-b");
    syncOnce(devB, server);

    expect(devB.fields["personal.fullName"]?.value).toBe("Aarav Mehta");
    expect(devB.fields["loan.amount"]?.value).toBe(500000);
    expect(devB.cursor).toBe(server.seq);
  });
});
