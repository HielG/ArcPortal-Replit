import { pgTable, text, timestamp, pgEnum, integer } from "drizzle-orm/pg-core";
import { tenantsTable } from "./tenants";
import { hotspotsTable } from "./hotspots";
import { sessionsTable } from "./sessions";
import { paymentMethodEnum } from "./sessions";

export const paymentStatusEnum = pgEnum("payment_status", ["PENDING", "SUCCESS", "FAILED", "REFUNDED"]);

export const transactionsTable = pgTable("transactions", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull().references(() => tenantsTable.id),
  hotspotId: text("hotspot_id").notNull().references(() => hotspotsTable.id),
  sessionId: text("session_id").references(() => sessionsTable.id),
  amount: integer("amount").notNull(),
  currency: text("currency").notNull().default("PHP"),
  paymentMethod: paymentMethodEnum("payment_method").notNull(),
  status: paymentStatusEnum("status").notNull().default("PENDING"),
  reference: text("reference"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Transaction = typeof transactionsTable.$inferSelect;
export type InsertTransaction = typeof transactionsTable.$inferInsert;
