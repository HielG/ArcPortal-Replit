import { Router } from "express";
import { TENANTS } from "../lib/mockData";

const router = Router();

// GET /api/tenants
router.get("/", (_req, res) => {
  res.json(TENANTS);
});

// GET /api/tenants/by-slug/:slug
router.get("/by-slug/:slug", (req, res) => {
  const tenant = TENANTS.find(t => t.slug === req.params.slug);
  if (!tenant) return res.status(404).json({ error: "Tenant not found" });
  res.json(tenant);
});

// GET /api/tenants/:tenantId
router.get("/:tenantId", (req, res) => {
  const tenant = TENANTS.find(t => t.id === req.params.tenantId);
  if (!tenant) return res.status(404).json({ error: "Tenant not found" });
  res.json(tenant);
});

export default router;
