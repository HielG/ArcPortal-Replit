import { Router, type Request, type Response } from "express";
import { db, hotspotsTable, sessionsTable, transactionsTable, tenantsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { nanoid } from "../lib/nanoid";

const router = Router({ mergeParams: true });

// Never expose the UniFi API key in any GET/list response.
type HotspotRow = typeof hotspotsTable.$inferSelect;
function safeHotspot(h: HotspotRow) {
  const { unifiApiKey: _omit, ...rest } = h;
  return {
    ...rest,
    hasUnifiApiKey: !!_omit, // lets the dashboard show "key saved" without exposing it
  };
}

async function buildHotspot(h: HotspotRow, tenantSlug: string) {
  const [activeUsersRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(sessionsTable)
    .where(and(eq(sessionsTable.hotspotId, h.id), eq(sessionsTable.status, "ACTIVE")));

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [revenueTodayRow] = await db
    .select({ total: sql<number>`coalesce(cast(sum(amount) as int), 0)` })
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.hotspotId, h.id),
        eq(transactionsTable.status, "SUCCESS"),
        sql`${transactionsTable.createdAt} >= ${today}`,
      ),
    );

  return {
    ...safeHotspot(h),
    createdAt: h.createdAt.toISOString(),
    updatedAt: h.updatedAt.toISOString(),
    activeUsers: activeUsersRow?.count ?? 0,
    revenueToday: revenueTodayRow?.total ?? 0,
    portalUrl: `/portal/${tenantSlug}/${h.slug}`,
  };
}

async function getTenantSlug(tenantId: string): Promise<string | null> {
  const [tenant] = await db.select({ slug: tenantsTable.slug }).from(tenantsTable).where(eq(tenantsTable.id, tenantId));
  return tenant?.slug ?? null;
}

router.get("/", async (req: Request, res: Response): Promise<void> => {
  const { tenantId } = req.params as { tenantId: string };
  const tenantSlug = await getTenantSlug(tenantId);
  if (!tenantSlug) { res.status(404).json({ error: "Tenant not found" }); return; }
  const hotspots = await db.select().from(hotspotsTable).where(eq(hotspotsTable.tenantId, tenantId));
  const results = await Promise.all(hotspots.map(h => buildHotspot(h, tenantSlug)));
  res.json(results);
});

router.get("/by-slug/:hotspotSlug", async (req: Request, res: Response): Promise<void> => {
  const { tenantId, hotspotSlug } = req.params as { tenantId: string; hotspotSlug: string };
  const tenantSlug = await getTenantSlug(tenantId);
  if (!tenantSlug) { res.status(404).json({ error: "Tenant not found" }); return; }
  const [h] = await db
    .select()
    .from(hotspotsTable)
    .where(and(eq(hotspotsTable.tenantId, tenantId), eq(hotspotsTable.slug, hotspotSlug)));
  if (!h) { res.status(404).json({ error: "Hotspot not found" }); return; }
  res.json(await buildHotspot(h, tenantSlug));
});

router.get("/:hotspotId", async (req: Request, res: Response): Promise<void> => {
  const { tenantId, hotspotId } = req.params as { tenantId: string; hotspotId: string };
  const tenantSlug = await getTenantSlug(tenantId);
  if (!tenantSlug) { res.status(404).json({ error: "Tenant not found" }); return; }
  const [h] = await db
    .select()
    .from(hotspotsTable)
    .where(and(eq(hotspotsTable.tenantId, tenantId), eq(hotspotsTable.id, hotspotId)));
  if (!h) { res.status(404).json({ error: "Hotspot not found" }); return; }
  res.json(await buildHotspot(h, tenantSlug));
});

router.post("/", async (req: Request, res: Response): Promise<void> => {
  const { tenantId } = req.params as { tenantId: string };
  const tenantSlug = await getTenantSlug(tenantId);
  if (!tenantSlug) { res.status(404).json({ error: "Tenant not found" }); return; }
  const {
    name, slug, location, status = "ONLINE",
    routerType, routerAuthUrlTemplate,
    unifiControllerUrl, unifiApiKey, unifiSiteId,
  } = req.body;
  const [h] = await db
    .insert(hotspotsTable)
    .values({
      id: `h-${nanoid(8)}`,
      tenantId, name, slug, location,
      status: status as "ONLINE" | "OFFLINE" | "DEGRADED",
      routerType: routerType ?? "NONE",
      routerAuthUrlTemplate: routerAuthUrlTemplate ?? null,
      unifiControllerUrl: unifiControllerUrl ?? null,
      unifiApiKey: unifiApiKey ?? null,
      unifiSiteId: unifiSiteId ?? null,
    })
    .returning();
  res.status(201).json(await buildHotspot(h, tenantSlug));
});

router.patch("/:hotspotId", async (req: Request, res: Response): Promise<void> => {
  const { tenantId, hotspotId } = req.params as { tenantId: string; hotspotId: string };
  const tenantSlug = await getTenantSlug(tenantId);
  if (!tenantSlug) { res.status(404).json({ error: "Tenant not found" }); return; }

  const {
    name, location, status,
    routerType, routerAuthUrlTemplate,
    unifiControllerUrl, unifiApiKey, unifiSiteId,
  } = req.body;

  const updates: Partial<typeof hotspotsTable.$inferInsert> = { updatedAt: new Date() };
  if (name !== undefined) updates.name = name;
  if (location !== undefined) updates.location = location;
  if (status !== undefined) updates.status = status;
  if (routerType !== undefined) updates.routerType = routerType;
  if (routerAuthUrlTemplate !== undefined) updates.routerAuthUrlTemplate = routerAuthUrlTemplate || null;
  if (unifiControllerUrl !== undefined) updates.unifiControllerUrl = unifiControllerUrl || null;
  // Only update the API key if a new non-empty value is provided; empty string = keep existing
  if (unifiApiKey) updates.unifiApiKey = unifiApiKey;
  if (unifiSiteId !== undefined) updates.unifiSiteId = unifiSiteId || null;

  const [h] = await db
    .update(hotspotsTable)
    .set(updates)
    .where(and(eq(hotspotsTable.tenantId, tenantId), eq(hotspotsTable.id, hotspotId)))
    .returning();
  if (!h) { res.status(404).json({ error: "Hotspot not found" }); return; }
  res.json(await buildHotspot(h, tenantSlug));
});

router.delete("/:hotspotId", async (req: Request, res: Response): Promise<void> => {
  const { tenantId, hotspotId } = req.params as { tenantId: string; hotspotId: string };
  const [deleted] = await db
    .delete(hotspotsTable)
    .where(and(eq(hotspotsTable.tenantId, tenantId), eq(hotspotsTable.id, hotspotId)))
    .returning();
  if (!deleted) { res.status(404).json({ error: "Hotspot not found" }); return; }
  res.status(204).send();
});

export default router;
