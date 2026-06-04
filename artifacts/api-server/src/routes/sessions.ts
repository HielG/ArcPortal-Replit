import { Router, type Request, type Response } from "express";
import { db, sessionsTable, hotspotsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router({ mergeParams: true });

function serializeSession(s: typeof sessionsTable.$inferSelect, hotspotName: string) {
  return {
    ...s,
    hotspotName,
    startedAt: s.startedAt.toISOString(),
    expiresAt: s.expiresAt.toISOString(),
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}

router.get("/", async (req: Request, res: Response): Promise<void> => {
  const { tenantId } = req.params as { tenantId: string };
  const rows = await db
    .select({ session: sessionsTable, hotspotName: hotspotsTable.name })
    .from(sessionsTable)
    .leftJoin(hotspotsTable, eq(sessionsTable.hotspotId, hotspotsTable.id))
    .where(eq(sessionsTable.tenantId, tenantId));
  res.json(rows.map(r => serializeSession(r.session, r.hotspotName ?? "Unknown")));
});

router.post("/:sessionId/extend", async (req: Request, res: Response): Promise<void> => {
  const { tenantId, sessionId } = req.params as { tenantId: string; sessionId: string };
  const additionalHours: number = req.body.additionalHours ?? 1;
  const [existing] = await db
    .select()
    .from(sessionsTable)
    .where(and(eq(sessionsTable.tenantId, tenantId), eq(sessionsTable.id, sessionId)));
  if (!existing) { res.status(404).json({ error: "Session not found" }); return; }
  const newExpiry = new Date(existing.expiresAt.getTime() + additionalHours * 3600 * 1000);
  const [updated] = await db
    .update(sessionsTable)
    .set({ expiresAt: newExpiry, durationHours: existing.durationHours + additionalHours, updatedAt: new Date() })
    .where(eq(sessionsTable.id, existing.id))
    .returning();
  const [hotspot] = await db.select().from(hotspotsTable).where(eq(hotspotsTable.id, updated.hotspotId));
  res.json(serializeSession(updated, hotspot?.name ?? "Unknown"));
});

router.post("/:sessionId/disconnect", async (req: Request, res: Response): Promise<void> => {
  const { tenantId, sessionId } = req.params as { tenantId: string; sessionId: string };
  const [updated] = await db
    .update(sessionsTable)
    .set({ status: "DISCONNECTED", updatedAt: new Date() })
    .where(and(eq(sessionsTable.tenantId, tenantId), eq(sessionsTable.id, sessionId)))
    .returning();
  if (!updated) { res.status(404).json({ error: "Session not found" }); return; }
  const [hotspot] = await db.select().from(hotspotsTable).where(eq(hotspotsTable.id, updated.hotspotId));
  res.json(serializeSession(updated, hotspot?.name ?? "Unknown"));
});

export default router;
