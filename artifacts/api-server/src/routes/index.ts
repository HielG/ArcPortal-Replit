import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tenantsRouter from "./tenants";
import hotspotsRouter from "./hotspots";
import plansRouter from "./plans";
import sessionsRouter from "./sessions";
import transactionsRouter from "./transactions";
import dashboardRouter from "./dashboard";
import settingsRouter from "./settings";
import portalRouter from "./portal";
import xenditRouter from "./xendit";
import { validateTenant } from "../middleware/validateTenant";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/tenants", tenantsRouter);
router.use("/tenants/:tenantId/hotspots", validateTenant, hotspotsRouter);
router.use("/tenants/:tenantId/plans", validateTenant, plansRouter);
router.use("/tenants/:tenantId/sessions", validateTenant, sessionsRouter);
router.use("/tenants/:tenantId/transactions", validateTenant, transactionsRouter);
router.use("/tenants/:tenantId/dashboard", validateTenant, dashboardRouter);
router.use("/tenants/:tenantId/settings", validateTenant, settingsRouter);
router.use("/portal", portalRouter);
router.use("/webhooks", xenditRouter);

export default router;
