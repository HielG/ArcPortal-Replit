import { Router } from "express";
import { getDashboardOverview, generateRevenueChart, getTopHotspots } from "../lib/mockData";

const router = Router({ mergeParams: true });

// GET /api/tenants/:tenantId/dashboard/overview
router.get("/overview", (req, res) => {
  res.json(getDashboardOverview(req.params.tenantId));
});

// GET /api/tenants/:tenantId/dashboard/revenue-chart
router.get("/revenue-chart", (req, res) => {
  res.json(generateRevenueChart(req.params.tenantId));
});

// GET /api/tenants/:tenantId/dashboard/top-hotspots
router.get("/top-hotspots", (req, res) => {
  res.json(getTopHotspots(req.params.tenantId));
});

export default router;
