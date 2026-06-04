import { pgTable, text, timestamp, pgEnum, integer } from "drizzle-orm/pg-core";
import { tenantsTable } from "./tenants";

export const hotspotStatusEnum = pgEnum("hotspot_status", ["ONLINE", "OFFLINE", "DEGRADED"]);

export const hotspotsTable = pgTable("hotspots", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull().references(() => tenantsTable.id),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  location: text("location").notNull(),
  status: hotspotStatusEnum("status").notNull().default("ONLINE"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Hotspot = typeof hotspotsTable.$inferSelect;
export type InsertHotspot = typeof hotspotsTable.$inferInsert;
