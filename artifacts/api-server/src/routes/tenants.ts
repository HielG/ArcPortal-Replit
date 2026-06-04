import { Router, type Request, type Response } from "express";
import { TENANTS } from "../lib/mockData";

const router = Router();

router.get("/", (_req: Request, res: Response): void => {
  res.json(TENANTS);
});

router.get("/by-slug/:slug", (req: Request, res: Response): void => {
  const tenant = TENANTS.find(t => t.slug === req.params.slug);
  if (!tenant) { res.status(404).json({ error: "Tenant not found" }); return; }
  res.json(tenant);
});

router.get("/:tenantId", (req: Request, res: Response): void => {
  const tenant = TENANTS.find(t => t.id === req.params.tenantId);
  if (!tenant) { res.status(404).json({ error: "Tenant not found" }); return; }
  res.json(tenant);
});

export default router;
