import { Router, type Request, type Response } from "express";
import { db, transactionsTable, hotspotsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router({ mergeParams: true });

router.get("/", async (req: Request, res: Response): Promise<void> => {
  const { tenantId } = req.params as { tenantId: string };
  const rows = await db
    .select({ tx: transactionsTable, hotspotName: hotspotsTable.name })
    .from(transactionsTable)
    .leftJoin(hotspotsTable, eq(transactionsTable.hotspotId, hotspotsTable.id))
    .where(eq(transactionsTable.tenantId, tenantId));
  res.json(
    rows.map(r => ({
      ...r.tx,
      hotspotName: r.hotspotName ?? "Unknown",
      createdAt: r.tx.createdAt.toISOString(),
    })),
  );
});

export default router;
