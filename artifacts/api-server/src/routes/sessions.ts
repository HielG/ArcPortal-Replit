import { Router, type Request, type Response } from "express";
import { db, sessionsTable, hotspotsTable } from "@workspace/db";
import { eq, and, gte, lte, count, sql } from "drizzle-orm";

const DEFAULT_THRESHOLD_MINUTES = 5;

function getThresholdMinutes(): number {
  const raw = process.env["EXPIRY_ALERT_THRESHOLD_MINUTES"];
  if (!raw) return DEFAULT_THRESHOLD_MINUTES;
  const parsed = Number(raw);
  if (Number.isNaN(parsed) || parsed <= 0) return DEFAULT_THRESHOLD_MINUTES;
  return parsed;
}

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

router.get("/expiring-soon", async (req: Request, res: Response): Promise<void> => {
  const { tenantId } = req.params as { tenantId: string };
  const thresholdMinutes = getThresholdMinutes();

  const rows = await db
    .select({ session: sessionsTable, hotspotName: hotspotsTable.name })
    .from(sessionsTable)
    .leftJoin(hotspotsTable, eq(sessionsTable.hotspotId, hotspotsTable.id))
    .where(
      and(
        eq(sessionsTable.tenantId, tenantId),
        eq(sessionsTable.status, "ACTIVE"),
        gte(sessionsTable.expiresAt, sql`now()`),
        lte(sessionsTable.expiresAt, sql`now() + (${thresholdMinutes} || ' minutes')::interval`),
      ),
    );

  res.json({
    thresholdMinutes,
    count: rows.length,
    sessions: rows.map((r) => ({
      id: r.session.id,
      hotspotId: r.session.hotspotId,
      hotspotName: r.hotspotName ?? "Unknown",
      deviceMac: r.session.deviceMac,
      ipAddress: r.session.ipAddress,
      expiresAt: r.session.expiresAt.toISOString(),
    })),
  });
});

router.get("/", async (req: Request, res: Response): Promise<void> => {
  const { tenantId } = req.params as { tenantId: string };

  const rawLimit = parseInt(req.query.limit as string, 10);
  const rawPage = parseInt(req.query.page as string, 10);
  const limit = isNaN(rawLimit) || rawLimit < 1 ? 50 : Math.min(rawLimit, 200);
  const page = isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;
  const offset = (page - 1) * limit;

  const statusFilter = req.query.status as string | undefined;
  const hotspotIdFilter = req.query.hotspotId as string | undefined;
  const fromFilter = req.query.from as string | undefined;
  const toFilter = req.query.to as string | undefined;

  const conditions = [eq(sessionsTable.tenantId, tenantId)];

  if (statusFilter) {
    const validStatuses = ["ACTIVE", "EXPIRED", "DISCONNECTED"] as const;
    if (validStatuses.includes(statusFilter as typeof validStatuses[number])) {
      conditions.push(eq(sessionsTable.status, statusFilter as typeof validStatuses[number]));
    } else {
      res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(", ")}` });
      return;
    }
  }

  if (hotspotIdFilter) {
    conditions.push(eq(sessionsTable.hotspotId, hotspotIdFilter));
  }

  if (fromFilter) {
    const fromDate = new Date(fromFilter);
    if (isNaN(fromDate.getTime())) {
      res.status(400).json({ error: "Invalid 'from' date" });
      return;
    }
    conditions.push(gte(sessionsTable.startedAt, fromDate));
  }

  if (toFilter) {
    const toDate = new Date(toFilter);
    if (isNaN(toDate.getTime())) {
      res.status(400).json({ error: "Invalid 'to' date" });
      return;
    }
    conditions.push(lte(sessionsTable.startedAt, toDate));
  }

  const where = and(...conditions);

  const [totalResult, rows] = await Promise.all([
    db.select({ count: count() }).from(sessionsTable).where(where),
    db
      .select({ session: sessionsTable, hotspotName: hotspotsTable.name })
      .from(sessionsTable)
      .leftJoin(hotspotsTable, eq(sessionsTable.hotspotId, hotspotsTable.id))
      .where(where)
      .limit(limit)
      .offset(offset),
  ]);

  const total = totalResult[0]?.count ?? 0;

  res.json({
    data: rows.map(r => serializeSession(r.session, r.hotspotName ?? "Unknown")),
    total,
    page,
    limit,
  });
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
