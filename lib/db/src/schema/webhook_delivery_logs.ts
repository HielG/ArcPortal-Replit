import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { tenantsTable } from "./tenants";

export const webhookDeliveryLogsTable = pgTable("webhook_delivery_logs", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").references(() => tenantsTable.id),
  webhookUrl: text("webhook_url").notNull(),
  eventType: text("event_type").notNull(),
  payload: text("payload").notNull(),
  attempts: integer("attempts").notNull(),
  status: text("status").notNull(),
  lastHttpStatus: integer("last_http_status"),
  lastError: text("last_error"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type WebhookDeliveryLog = typeof webhookDeliveryLogsTable.$inferSelect;
export type InsertWebhookDeliveryLog = typeof webhookDeliveryLogsTable.$inferInsert;
