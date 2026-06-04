import { Router } from "express";
import { PLANS } from "../lib/mockData";
import { nanoid } from "../lib/nanoid";

const router = Router({ mergeParams: true });

// GET /api/tenants/:tenantId/plans
router.get("/", (req, res) => {
  const plans = PLANS.filter(p => p.tenantId === req.params.tenantId);
  res.json(plans);
});

// POST /api/tenants/:tenantId/plans
router.post("/", (req, res) => {
  const { name, durationHours, speedMbps, price, hotspotId, isActive = true } = req.body;
  const plan = {
    id: `p-${nanoid(8)}`,
    tenantId: req.params.tenantId,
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

// PATCH /api/tenants/:tenantId/plans/:planId
router.patch("/:planId", (req, res) => {
  const idx = PLANS.findIndex(
    p => p.tenantId === req.params.tenantId && p.id === req.params.planId
  );
  if (idx === -1) return res.status(404).json({ error: "Plan not found" });
  const { name, durationHours, speedMbps, price, isActive } = req.body;
  if (name !== undefined) PLANS[idx].name = name;
  if (durationHours !== undefined) PLANS[idx].durationHours = durationHours;
  if (speedMbps !== undefined) PLANS[idx].speedMbps = speedMbps;
  if (price !== undefined) PLANS[idx].price = price;
  if (isActive !== undefined) PLANS[idx].isActive = isActive;
  res.json(PLANS[idx]);
});

// DELETE /api/tenants/:tenantId/plans/:planId
router.delete("/:planId", (req, res) => {
  const idx = PLANS.findIndex(
    p => p.tenantId === req.params.tenantId && p.id === req.params.planId
  );
  if (idx === -1) return res.status(404).json({ error: "Plan not found" });
  PLANS.splice(idx, 1);
  res.status(204).send();
});

export default router;
