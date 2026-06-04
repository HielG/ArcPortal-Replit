import { Router, type Request, type Response } from "express";
import { db, tenantsTable, hotspotsTable, sessionsTable, transactionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { nanoid } from "../lib/nanoid";

const router = Router();

router.post("/:tenantSlug/:hotspotSlug/session", async (req: Request, res: Response): Promise<void> => {
  const { tenantSlug, hotspotSlug } = req.params as { tenantSlug: string; hotspotSlug: string };

  const [tenant] = await db.select().from(tenantsTable).where(eq(tenantsTable.slug, tenantSlug));
  if (!tenant) { res.status(404).json({ error: "Tenant not found" }); return; }

  const [hotspot] = await db
    .select()
    .from(hotspotsTable)
    .where(and(eq(hotspotsTable.tenantId, tenant.id), eq(hotspotsTable.slug, hotspotSlug)));
  if (!hotspot) { res.status(404).json({ error: "Hotspot not found" }); return; }

  const { durationHours, speedMbps, paymentMethod, amount, deviceMac, ipAddress } = req.body;

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + durationHours * 3600 * 1000);
  const sessionId = `s-${nanoid(10)}`;

  const [session] = await db
    .insert(sessionsTable)
    .values({
      id: sessionId,
      tenantId: tenant.id,
      hotspotId: hotspot.id,
      deviceMac: deviceMac ?? null,
      ipAddress: ipAddress ?? null,
      speedMbps,
      durationHours,
      amount: amount ?? 0,
      paymentMethod,
      startedAt,
      expiresAt,
      status: "ACTIVE",
    })
    .returning();

  if (amount && amount > 0) {
    await db.insert(transactionsTable).values({
      id: `tx-${nanoid(10)}`,
      tenantId: tenant.id,
      hotspotId: hotspot.id,
      sessionId: session.id,
      amount,
      currency: "PHP",
      paymentMethod,
      status: "SUCCESS",
      reference: `ARC-${Date.now().toString(36).toUpperCase()}`,
    });
  }

  res.status(201).json({
    sessionId: session.id,
    tenantName: tenant.name,
    hotspotName: hotspot.name,
    durationHours,
    speedMbps,
    amount: amount ?? 0,
    paymentMethod,
    startedAt: session.startedAt.toISOString(),
    expiresAt: session.expiresAt.toISOString(),
  });
});

export default router;
