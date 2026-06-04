import { Router, type Request, type Response } from "express";
import { getTransactions } from "../lib/mockData";

const router = Router({ mergeParams: true });

router.get("/", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  res.json(getTransactions(tenantId));
});

export default router;
