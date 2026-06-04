import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { tenantsTable } from "./tenants";

export const tenantSettingsTable = pgTable("tenant_settings", {
  tenantId: text("tenant_id")
    .primaryKey()
    .references(() => tenantsTable.id),
  expiryAlertThresholdMinutes: integer("expiry_alert_threshold_minutes")
    .notNull()
    .default(5),
  expiryAlertWebhookUrl: text("expiry_alert_webhook_url"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type TenantSettings = typeof tenantSettingsTable.$inferSelect;
export type InsertTenantSettings = typeof tenantSettingsTable.$inferInsert;
