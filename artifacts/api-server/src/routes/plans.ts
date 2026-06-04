import { Router, type Request, type Response } from "express";
import { db, plansTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { nanoid } from "../lib/nanoid";

const router = Router({ mergeParams: true });

function serializePlan(p: typeof plansTable.$inferSelect) {
  return { ...p, createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString() };
}

router.get("/", async (req: Request, res: Response): Promise<void> => {
  const { tenantId } = req.params as { tenantId: string };
  const plans = await db.select().from(plansTable).where(eq(plansTable.tenantId, tenantId));
  res.json(plans.map(serializePlan));
});

router.post("/", async (req: Request, res: Response): Promise<void> => {
  const { tenantId } = req.params as { tenantId: string };
  const { name, durationHours, speedMbps, price, hotspotId, isActive = true } = req.body;
  const [plan] = await db
    .insert(plansTable)
    .values({
      id: `p-${nanoid(8)}`,
      tenantId,
      hotspotId: hotspotId ?? null,
      name,
      durationHours,
      speedMbps,
      price,
      isActive,
    })
    .returning();
  res.status(201).json(serializePlan(plan));
});

router.patch("/:planId", async (req: Request, res: Response): Promise<void> => {
  const { tenantId, planId } = req.params as { tenantId: string; planId: string };
  const { name, durationHours, speedMbps, price, isActive } = req.body;
  const updates: Partial<typeof plansTable.$inferInsert> = { updatedAt: new Date() };
  if (name !== undefined) updates.name = name;
  if (durationHours !== undefined) updates.durationHours = durationHours;
  if (speedMbps !== undefined) updates.speedMbps = speedMbps;
  if (price !== undefined) updates.price = price;
  if (isActive !== undefined) updates.isActive = isActive;
  const [plan] = await db
    .update(plansTable)
    .set(updates)
    .where(and(eq(plansTable.tenantId, tenantId), eq(plansTable.id, planId)))
    .returning();
  if (!plan) { res.status(404).json({ error: "Plan not found" }); return; }
  res.json(serializePlan(plan));
});

router.delete("/:planId", async (req: Request, res: Response): Promise<void> => {
  const { tenantId, planId } = req.params as { tenantId: string; planId: string };
  const [deleted] = await db
    .delete(plansTable)
    .where(and(eq(plansTable.tenantId, tenantId), eq(plansTable.id, planId)))
    .returning();
  if (!deleted) { res.status(404).json({ error: "Plan not found" }); return; }
  res.status(204).send();
});

export default router;
