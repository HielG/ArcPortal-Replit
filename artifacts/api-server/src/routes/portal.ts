import { Router, type Request, type Response } from "express";
import { TENANTS, HOTSPOTS, SESSIONS } from "../lib/mockData";
import { nanoid } from "../lib/nanoid";

const router = Router();

router.post("/:tenantSlug/:hotspotSlug/session", (req: Request, res: Response): void => {
  const tenant = TENANTS.find(t => t.slug === req.params.tenantSlug);
  if (!tenant) { res.status(404).json({ error: "Tenant not found" }); return; }

  const hotspot = HOTSPOTS.find(h => h.tenantId === tenant.id && h.slug === req.params.hotspotSlug);
  if (!hotspot) { res.status(404).json({ error: "Hotspot not found" }); return; }

  const { durationHours, speedMbps, paymentMethod, amount, deviceMac, ipAddress } = req.body;

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + durationHours * 3600 * 1000);

  const session = {
    id: `s-${nanoid(10)}`,
    tenantId: tenant.id,
    hotspotId: hotspot.id,
    hotspotName: hotspot.name,
    deviceMac: deviceMac ?? null,
    ipAddress: ipAddress ?? null,
    speedMbps,
    durationHours,
    amount: amount ?? 0,
    paymentMethod,
    startedAt: startedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
    status: "ACTIVE" as typeof SESSIONS[0]["status"],
    createdAt: startedAt.toISOString(),
  };

  SESSIONS.push(session);

  res.status(201).json({
    sessionId: session.id,
    tenantName: tenant.name,
    hotspotName: hotspot.name,
    durationHours,
    speedMbps,
    amount: amount ?? 0,
    paymentMethod,
    startedAt: session.startedAt,
    expiresAt: session.expiresAt,
  });
});

export default router;
