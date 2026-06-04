import { Router, type Request, type Response } from "express";
import { PLANS } from "../lib/mockData";
import { nanoid } from "../lib/nanoid";

const router = Router({ mergeParams: true });

router.get("/", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  res.json(PLANS.filter(p => p.tenantId === tenantId));
});

router.post("/", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  const { name, durationHours, speedMbps, price, hotspotId, isActive = true } = req.body;
  const plan = {
    id: `p-${nanoid(8)}`,
    tenantId,
    hotspotId: hotspotId ?? null,
    name,
    durationHours,
    speedMbps,
    price,
    isActive,
    createdAt: new Date().toISOString(),
  };
  PLANS.push(plan);
  res.status(201).json(plan);
});

router.patch("/:planId", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  const idx = PLANS.findIndex(p => p.tenantId === tenantId && p.id === req.params.planId);
  if (idx === -1) { res.status(404).json({ error: "Plan not found" }); return; }
  const { name, durationHours, speedMbps, price, isActive } = req.body;
  if (name !== undefined) PLANS[idx].name = name;
  if (durationHours !== undefined) PLANS[idx].durationHours = durationHours;
  if (speedMbps !== undefined) PLANS[idx].speedMbps = speedMbps;
  if (price !== undefined) PLANS[idx].price = price;
  if (isActive !== undefined) PLANS[idx].isActive = isActive;
  res.json(PLANS[idx]);
});

router.delete("/:planId", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  const idx = PLANS.findIndex(p => p.tenantId === tenantId && p.id === req.params.planId);
  if (idx === -1) { res.status(404).json({ error: "Plan not found" }); return; }
  PLANS.splice(idx, 1);
  res.status(204).send();
});

export default router;
