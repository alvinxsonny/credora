import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  jsonb,
  primaryKey,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export * from "./auth-schema";

export const applications = pgTable("applications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  status: text("status", { enum: ["draft", "submitted"] })
    .notNull()
    .default("draft"),
  referenceNo: text("reference_no"),
  seq: integer("seq").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }),
  decision: jsonb("decision").$type<Record<string, unknown> | null>(),
});

export const applicationFields = pgTable(
  "application_fields",
  {
    applicationId: uuid("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    fieldId: text("field_id").notNull(),
    value: jsonb("value").$type<unknown>().notNull(),
    rev: integer("rev").notNull().default(1),
    seq: integer("seq").notNull(),
    updatedByDevice: text("updated_by_device").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.applicationId, table.fieldId] })]
);

export const syncOps = pgTable("sync_ops", {
  opId: text("op_id").primaryKey(),
  applicationId: uuid("application_id")
    .notNull()
    .references(() => applications.id, { onDelete: "cascade" }),
  deviceId: text("device_id").notNull(),
  fieldId: text("field_id").notNull(),
  result: jsonb("result").$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const deviceSnapshots = pgTable(
  "device_snapshots",
  {
    applicationId: uuid("application_id")
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
    deviceId: text("device_id").notNull(),
    deviceName: text("device_name").notNull(),
    snapshot: jsonb("snapshot").$type<Record<string, unknown>>().notNull(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.applicationId, table.deviceId] })]
);

export const uploads = pgTable("uploads", {
  id: uuid("id").defaultRandom().primaryKey(),
  applicationId: uuid("application_id")
    .notNull()
    .references(() => applications.id, { onDelete: "cascade" }),
  slot: text("slot", { enum: ["idProof", "incomeProof"] }).notNull(),
  fileName: text("file_name").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  totalChunks: integer("total_chunks").notNull(),
  receivedChunks: jsonb("received_chunks")
    .$type<Array<{ index: number; sha256: string }>>()
    .notNull()
    .default([]),
  status: text("status", { enum: ["uploading", "complete"] })
    .notNull()
    .default("uploading"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const activity = pgTable("activity", {
  id: uuid("id").defaultRandom().primaryKey(),
  applicationId: uuid("application_id")
    .notNull()
    .references(() => applications.id, { onDelete: "cascade" }),
  deviceId: text("device_id").notNull(),
  type: text("type").notNull(),
  detail: jsonb("detail").$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
