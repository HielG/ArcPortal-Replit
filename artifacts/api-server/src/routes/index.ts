import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tenantsRouter from "./tenants";
import hotspotsRouter from "./hotspots";
import plansRouter from "./plans";
import sessionsRouter from "./sessions";
import transactionsRouter from "./transactions";
import dashboardRouter from "./dashboard";
import portalRouter from "./portal";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/tenants", tenantsRouter);
router.use("/tenants/:tenantId/hotspots", hotspotsRouter);
router.use("/tenants/:tenantId/plans", plansRouter);
router.use("/tenants/:tenantId/sessions", sessionsRouter);
router.use("/tenants/:tenantId/transactions", transactionsRouter);
router.use("/tenants/:tenantId/dashboard", dashboardRouter);
router.use("/portal", portalRouter);

export default router;
