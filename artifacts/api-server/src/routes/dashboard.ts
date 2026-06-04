import { Router, type Request, type Response } from "express";
import { db, sessionsTable, transactionsTable, hotspotsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";

const router = Router({ mergeParams: true });

router.get("/overview", async (req: Request, res: Response): Promise<void> => {
  const { tenantId } = req.params as { tenantId: string };

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [revTodayRow] = await db
    .select({ total: sql<number>`coalesce(cast(sum(amount) as int), 0)` })
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.tenantId, tenantId),
        eq(transactionsTable.status, "SUCCESS"),
        sql`${transactionsTable.createdAt} >= ${todayStart}`,
      ),
    );

  const [revMonthRow] = await db
    .select({ total: sql<number>`coalesce(cast(sum(amount) as int), 0)` })
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.tenantId, tenantId),
        eq(transactionsTable.status, "SUCCESS"),
        sql`${transactionsTable.createdAt} >= ${monthStart}`,
      ),
    );

  const [activeUsersRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(sessionsTable)
    .where(and(eq(sessionsTable.tenantId, tenantId), eq(sessionsTable.status, "ACTIVE")));

  const [txTodayRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.tenantId, tenantId),
        sql`${transactionsTable.createdAt} >= ${todayStart}`,
      ),
    );

  const hotspotRows = await db
    .select({ status: hotspotsTable.status })
    .from(hotspotsTable)
    .where(eq(hotspotsTable.tenantId, tenantId));

  const hotspotsTotal = hotspotRows.length;
  const hotspotsOnline = hotspotRows.filter(h => h.status === "ONLINE").length;

  res.json({
    revenueToday: revTodayRow?.total ?? 0,
    revenueThisMonth: revMonthRow?.total ?? 0,
    activeUsers: activeUsersRow?.count ?? 0,
    hotspotsOnline,
    hotspotsTotal,
    transactionsToday: txTodayRow?.count ?? 0,
  });
});

router.get("/revenue-chart", async (req: Request, res: Response): Promise<void> => {
  const { tenantId } = req.params as { tenantId: string };

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const rows = await db
    .select({
      date: sql<string>`to_char(date_trunc('day', ${transactionsTable.createdAt}), 'YYYY-MM-DD')`,
      revenue: sql<number>`coalesce(cast(sum(${transactionsTable.amount}) as int), 0)`,
      transactions: sql<number>`cast(count(*) as int)`,
    })
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.tenantId, tenantId),
        eq(transactionsTable.status, "SUCCESS"),
        sql`${transactionsTable.createdAt} >= ${thirtyDaysAgo}`,
      ),
    )
    .groupBy(sql`date_trunc('day', ${transactionsTable.createdAt})`)
    .orderBy(sql`date_trunc('day', ${transactionsTable.createdAt})`);

  const byDate = new Map(rows.map(r => [r.date, r]));

  const result = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const row = byDate.get(dateStr);
    result.push({ date: dateStr, revenue: row?.revenue ?? 0, transactions: row?.transactions ?? 0 });
  }

  res.json(result);
});

router.get("/top-hotspots", async (req: Request, res: Response): Promise<void> => {
  const { tenantId } = req.params as { tenantId: string };

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const hotspots = await db
    .select()
    .from(hotspotsTable)
    .where(eq(hotspotsTable.tenantId, tenantId));

  const results = await Promise.all(
    hotspots.map(async h => {
      const [activeRow] = await db
        .select({ count: sql<number>`cast(count(*) as int)` })
        .from(sessionsTable)
        .where(and(eq(sessionsTable.hotspotId, h.id), eq(sessionsTable.status, "ACTIVE")));

      const [revRow] = await db
        .select({ total: sql<number>`coalesce(cast(sum(amount) as int), 0)` })
        .from(transactionsTable)
        .where(
          and(
            eq(transactionsTable.hotspotId, h.id),
            eq(transactionsTable.status, "SUCCESS"),
            sql`${transactionsTable.createdAt} >= ${todayStart}`,
          ),
        );

      return {
        id: h.id,
        name: h.name,
        location: h.location,
        status: h.status,
        activeUsers: activeRow?.count ?? 0,
        revenueToday: revRow?.total ?? 0,
      };
    }),
  );

  res.json(results);
});

export default router;
