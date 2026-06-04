import { pgTable, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { tenantsTable } from "./tenants";

export const hotspotStatusEnum = pgEnum("hotspot_status", ["ONLINE", "OFFLINE", "DEGRADED"]);

export const hotspotsTable = pgTable("hotspots", {
  id: text("id").primaryKey(),
  tenantId: text("tenant_id").notNull().references(() => tenantsTable.id),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  location: text("location").notNull(),
  status: hotspotStatusEnum("status").notNull().default("ONLINE"),

  // ── Router integration ────────────────────────────────────────────────────
  // routerType controls which grant mechanism is used after payment:
  //   NONE           — no router integration (show success page directly)
  //   UNIFI_API      — server calls UniFi External Hotspot API (server-side)
  //   BROWSER_REDIRECT — browser is redirected to a local router URL (client-side)
  routerType: text("router_type").notNull().default("NONE"),

  // UNIFI_API fields — controller must be reachable from this server
  // unifiApiKey is write-only; never returned in list/get API responses
  unifiControllerUrl: text("unifi_controller_url"), // e.g. https://192.168.1.1:8443
  unifiApiKey: text("unifi_api_key"),               // Bearer token from UniFi settings
  unifiSiteId: text("unifi_site_id"),               // site name slug, usually "default"

  // BROWSER_REDIRECT fields — URL template with {mac}, {ip}, {redirect} placeholders
  // The guest's browser is redirected here after payment; it hits the local router.
  // Examples: CoovaChilli, MikroTik Hotspot, OpenWrt/Nodogsplash
  routerAuthUrlTemplate: text("router_auth_url_template"),

  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Hotspot = typeof hotspotsTable.$inferSelect;
export type InsertHotspot = typeof hotspotsTable.$inferInsert;
