import { Router } from "express";
import { getTransactions } from "../lib/mockData";

const router = Router({ mergeParams: true });

// GET /api/tenants/:tenantId/transactions
router.get("/", (req, res) => {
  res.json(getTransactions(req.params.tenantId));
});

export default router;
