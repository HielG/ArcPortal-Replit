import { pgTable, text, timestamp, integer, pgEnum, index } from "drizzle-orm/pg-core";
import { tenantsTable } from "./tenants";
import { hotspotsTable } from "./hotspots";

export const pendingPaymentStatusEnum = pgEnum("pending_payment_status", [
  "PENDING",
  "PAID",
  "FAILED",
  "EXPIRED",
]);

export const pendingPaymentsTable = pgTable("pending_payments", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull().references(() => tenantsTable.id),
  hotspotId: text("hotspot_id").notNull().references(() => hotspotsTable.id),
  tenantSlug: text("tenant_slug").notNull(),
  hotspotSlug: text("hotspot_slug").notNull(),
  xenditInvoiceId: text("xendit_invoice_id").notNull(),
  xenditInvoiceUrl: text("xendit_invoice_url").notNull(),
  durationHours: integer("duration_hours").notNull(),
  speedMbps: integer("speed_mbps").notNull(),
  amount: integer("amount").notNull(),
  paymentMethod: text("payment_method").notNull(),
  voucherCode: text("voucher_code"),
  status: pendingPaymentStatusEnum("status").notNull().default("PENDING"),
  sessionId: text("session_id"),
  // Device info captured from router redirect query params (?mac=&ip=&url=)
  deviceMac: text("device_mac"),
  deviceIp: text("device_ip"),
  originalUrl: text("original_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
}, (table) => [
  index("pending_payments_xendit_invoice_idx").on(table.xenditInvoiceId),
  index("pending_payments_status_idx").on(table.status, table.createdAt),
]);

export type PendingPayment = typeof pendingPaymentsTable.$inferSelect;
export type InsertPendingPayment = typeof pendingPaymentsTable.$inferInsert;
