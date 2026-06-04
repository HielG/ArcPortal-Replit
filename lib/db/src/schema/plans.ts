import { pgTable, text, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { tenantsTable } from "./tenants";
import { hotspotsTable } from "./hotspots";

export const plansTable = pgTable("plans", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull().references(() => tenantsTable.id),
  hotspotId: text("hotspot_id").references(() => hotspotsTable.id),
  name: text("name").notNull(),
  durationHours: integer("duration_hours").notNull(),
  speedMbps: integer("speed_mbps").notNull(),
  price: integer("price").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Plan = typeof plansTable.$inferSelect;
export type InsertPlan = typeof plansTable.$inferInsert;
