import { Router, type Request, type Response } from "express";
import { getDashboardOverview, generateRevenueChart, getTopHotspots } from "../lib/mockData";

const router = Router({ mergeParams: true });

router.get("/overview", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  res.json(getDashboardOverview(tenantId));
});

router.get("/revenue-chart", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  res.json(generateRevenueChart(tenantId));
});

router.get("/top-hotspots", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  res.json(getTopHotspots(tenantId));
});

export default router;
