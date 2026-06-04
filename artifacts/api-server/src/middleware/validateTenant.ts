import { type Request, type Response, type NextFunction } from "express";
import { db, tenantsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function validateTenant(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const { tenantId } = req.params as { tenantId?: string };

  if (!tenantId) {
    next();
    return;
  }

  const [tenant] = await db
    .select({ id: tenantsTable.id })
    .from(tenantsTable)
    .where(eq(tenantsTable.id, tenantId))
    .limit(1);

  if (!tenant) {
    res.status(404).json({ error: "Tenant not found" });
    return;
  }

  next();
}
