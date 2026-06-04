import { pgTable, text, timestamp, pgEnum, integer } from "drizzle-orm/pg-core";
import { tenantsTable } from "./tenants";
import { hotspotsTable } from "./hotspots";

export const sessionStatusEnum = pgEnum("session_status", ["ACTIVE", "EXPIRED", "DISCONNECTED"]);
export const paymentMethodEnum = pgEnum("payment_method", ["GCASH", "MAYA", "CARD", "VOUCHER"]);

export const sessionsTable = pgTable("sessions", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull().references(() => tenantsTable.id),
  hotspotId: text("hotspot_id").notNull().references(() => hotspotsTable.id),
  deviceMac: text("device_mac"),
  ipAddress: text("ip_address"),
  speedMbps: integer("speed_mbps").notNull(),
  durationHours: integer("duration_hours").notNull(),
  amount: integer("amount").notNull().default(0),
  paymentMethod: paymentMethodEnum("payment_method").notNull(),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
  status: sessionStatusEnum("status").notNull().default("ACTIVE"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Session = typeof sessionsTable.$inferSelect;
export type InsertSession = typeof sessionsTable.$inferInsert;
