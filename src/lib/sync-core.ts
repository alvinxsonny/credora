// Per-field optimistic concurrency sync core. Pure functions, no I/O.

export type Json =
  | string
  | number
  | boolean
  | null
  | Json[]
  | { [k: string]: Json };

export function deepEqual(a: Json | undefined, b: Json | undefined): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

// ---------- server side ----------
export interface ServerField {
  value: Json;
  rev: number;
  seq: number;
}

export interface Op {
  opId: string;
  fieldId: string;
  value: Json;
  baseRev: number;
}

export type OpResult =
  | { opId: string; status: "applied"; rev: number }
  | { opId: string; status: "noop"; rev: number }
  | { opId: string; status: "conflict"; serverValue: Json; serverRev: number };

export interface ServerState {
  fields: Record<string, ServerField>;
  seq: number;
  seenOps: Record<string, OpResult>;
}

export function newServer(): ServerState {
  return { fields: {}, seq: 0, seenOps: {} };
}

export interface OpDecision {
  result: OpResult;
  nextField?: { value: Json; rev: number };
}

/**
 * Pure per-field optimistic concurrency decision used by both
 * in-memory `applyOp` and the Postgres `POST /api/sync` handler.
 */
export function decideOp(
  cur: Pick<ServerField, "value" | "rev"> | undefined,
  op: Op
): OpDecision {
  const curRev = cur?.rev ?? 0;
  if (cur && deepEqual(cur.value, op.value)) {
    return {
      result: { opId: op.opId, status: "noop", rev: cur.rev },
    };
  }
  if (op.baseRev === curRev) {
    const nextRev = curRev + 1;
    return {
      result: { opId: op.opId, status: "applied", rev: nextRev },
      nextField: { value: op.value, rev: nextRev },
    };
  }
  return {
    result: {
      opId: op.opId,
      status: "conflict",
      serverValue: cur ? cur.value : null,
      serverRev: curRev,
    },
  };
}

export function applyOp(s: ServerState, op: Op): OpResult {
  const seen = s.seenOps[op.opId];
  if (seen) return seen; // idempotent: a retried op returns the original answer

  const cur = s.fields[op.fieldId];
  const decision = decideOp(cur, op);
  if (decision.nextField) {
    s.seq += 1;
    s.fields[op.fieldId] = {
      value: decision.nextField.value,
      rev: decision.nextField.rev,
      seq: s.seq,
    };
  }
  s.seenOps[op.opId] = decision.result;
  return decision.result;
}

export function changesSince(s: ServerState, since: number) {
  return Object.entries(s.fields)
    .filter(([, f]) => f.seq > since)
    .map(([fieldId, f]) => ({
      fieldId,
      value: f.value,
      rev: f.rev,
      seq: f.seq,
    }));
}

// ---------- client side ----------
export interface LocalField {
  value: Json;
  baseRev: number; // last server revision this device knew
  dirty: boolean; // has a local change the server has not confirmed
  version: number; // local edit counter (used to build opIds)
  conflict?: { serverValue: Json; serverRev: number };
}

export interface Client {
  deviceId: string;
  fields: Record<string, LocalField>;
  cursor: number; // last server seq pulled
}

export function newClient(deviceId: string): Client {
  return { deviceId, fields: {}, cursor: 0 };
}

export function edit(c: Client, fieldId: string, value: Json) {
  const f = c.fields[fieldId] ?? {
    value: null,
    baseRev: 0,
    dirty: false,
    version: 0,
  };
  if (deepEqual(f.value, value) && f.dirty === false && c.fields[fieldId])
    return;
  c.fields[fieldId] = { ...f, value, dirty: true, version: f.version + 1 };
}

export function pendingOps(c: Client): Op[] {
  return Object.entries(c.fields)
    .filter(([, f]) => f.dirty && !f.conflict)
    .map(([fieldId, f]) => ({
      opId: `${c.deviceId}:${fieldId}:${f.version}`,
      fieldId,
      value: f.value,
      baseRev: f.baseRev,
    }));
}

export function applyResults(c: Client, ops: Op[], results: OpResult[]) {
  for (const op of ops) {
    const r = results.find((x) => x.opId === op.opId);
    const f = c.fields[op.fieldId];
    if (!r || !f) continue;
    const unchangedSinceSend = deepEqual(f.value, op.value);
    if (r.status === "applied" || r.status === "noop") {
      f.baseRev = r.rev;
      if (unchangedSinceSend) f.dirty = false; // else user kept typing: stays dirty on new base
    } else {
      f.conflict = { serverValue: r.serverValue, serverRev: r.serverRev };
    }
  }
}

export function applyRemote(
  c: Client,
  changes: ReturnType<typeof changesSince>
) {
  for (const ch of changes) {
    const f = c.fields[ch.fieldId];
    if (!f || !f.dirty || deepEqual(f.value, ch.value)) {
      c.fields[ch.fieldId] = {
        value: ch.value,
        baseRev: ch.rev,
        dirty: false,
        version: f?.version ?? 0,
      };
    } else if (ch.rev > f.baseRev) {
      f.conflict = { serverValue: ch.value, serverRev: ch.rev };
    }
    c.cursor = Math.max(c.cursor, ch.seq);
  }
}

export function resolveConflict(
  c: Client,
  fieldId: string,
  choice: "mine" | "theirs" | { custom: Json }
) {
  const f = c.fields[fieldId];
  if (!f?.conflict) return;
  const { serverValue, serverRev } = f.conflict;
  if (choice === "theirs") {
    c.fields[fieldId] = {
      value: serverValue,
      baseRev: serverRev,
      dirty: false,
      version: f.version,
    };
  } else {
    const value = choice === "mine" ? f.value : choice.custom;
    c.fields[fieldId] = {
      value,
      baseRev: serverRev,
      dirty: true,
      version: f.version + 1,
    };
  }
}

// One round trip: push pending ops, then pull everything newer.
export function syncOnce(
  c: Client,
  s: ServerState,
  opts?: { dropResponse?: boolean }
) {
  const ops = pendingOps(c);
  const results = ops.map((op) => applyOp(s, op));
  if (opts?.dropResponse) return; // simulate: server applied, response lost
  applyResults(c, ops, results);
  applyRemote(c, changesSince(s, c.cursor));
}
