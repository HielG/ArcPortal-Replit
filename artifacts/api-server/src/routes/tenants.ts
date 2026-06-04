import { Router, type Request, type Response } from "express";
import { db, tenantsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

function serializeTenant(t: typeof tenantsTable.$inferSelect) {
  return { ...t, createdAt: t.createdAt.toISOString(), updatedAt: t.updatedAt.toISOString() };
}

router.get("/", async (_req: Request, res: Response): Promise<void> => {
  const tenants = await db.select().from(tenantsTable);
  res.json(tenants.map(serializeTenant));
});

router.get("/by-slug/:slug", async (req: Request, res: Response): Promise<void> => {
  const { slug } = req.params as { slug: string };
  const [tenant] = await db.select().from(tenantsTable).where(eq(tenantsTable.slug, slug));
  if (!tenant) { res.status(404).json({ error: "Tenant not found" }); return; }
  res.json(serializeTenant(tenant));
});

router.get("/:tenantId", async (req: Request, res: Response): Promise<void> => {
  const { tenantId } = req.params as { tenantId: string };
  const [tenant] = await db.select().from(tenantsTable).where(eq(tenantsTable.id, tenantId));
  if (!tenant) { res.status(404).json({ error: "Tenant not found" }); return; }
  res.json(serializeTenant(tenant));
});

export default router;
