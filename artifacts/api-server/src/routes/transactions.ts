import { Router, type Request, type Response } from "express";
import { db, transactionsTable, hotspotsTable } from "@workspace/db";
import { eq, and, gte, lte, count } from "drizzle-orm";

const router = Router({ mergeParams: true });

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

  const conditions = [eq(transactionsTable.tenantId, tenantId)];

  if (statusFilter) {
    const validStatuses = ["PENDING", "SUCCESS", "FAILED", "REFUNDED"] as const;
    if (validStatuses.includes(statusFilter as typeof validStatuses[number])) {
      conditions.push(eq(transactionsTable.status, statusFilter as typeof validStatuses[number]));
    } else {
      res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(", ")}` });
      return;
    }
  }

  if (hotspotIdFilter) {
    conditions.push(eq(transactionsTable.hotspotId, hotspotIdFilter));
  }

  if (fromFilter) {
    const fromDate = new Date(fromFilter);
    if (isNaN(fromDate.getTime())) {
      res.status(400).json({ error: "Invalid 'from' date" });
      return;
    }
    conditions.push(gte(transactionsTable.createdAt, fromDate));
  }

  if (toFilter) {
    const toDate = new Date(toFilter);
    if (isNaN(toDate.getTime())) {
      res.status(400).json({ error: "Invalid 'to' date" });
      return;
    }
    conditions.push(lte(transactionsTable.createdAt, toDate));
  }

  const where = and(...conditions);

  const [totalResult, rows] = await Promise.all([
    db.select({ count: count() }).from(transactionsTable).where(where),
    db
      .select({ tx: transactionsTable, hotspotName: hotspotsTable.name })
      .from(transactionsTable)
      .leftJoin(hotspotsTable, eq(transactionsTable.hotspotId, hotspotsTable.id))
      .where(where)
      .limit(limit)
      .offset(offset),
  ]);

  const total = totalResult[0]?.count ?? 0;

  res.json({
    data: rows.map(r => ({
      ...r.tx,
      hotspotName: r.hotspotName ?? "Unknown",
      createdAt: r.tx.createdAt.toISOString(),
    })),
    total,
    page,
    limit,
  });
});

export default router;
