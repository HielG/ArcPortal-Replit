import { Router } from "express";
import { TENANTS, HOTSPOTS, SESSIONS } from "../lib/mockData";
import { nanoid } from "../lib/nanoid";

const router = Router();

// POST /api/portal/:tenantSlug/:hotspotSlug/session
router.post("/:tenantSlug/:hotspotSlug/session", (req, res) => {
  const tenant = TENANTS.find(t => t.slug === req.params.tenantSlug);
  if (!tenant) return res.status(404).json({ error: "Tenant not found" });

  const hotspot = HOTSPOTS.find(
    h => h.tenantId === tenant.id && h.slug === req.params.hotspotSlug
  );
  if (!hotspot) return res.status(404).json({ error: "Hotspot not found" });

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
    status: "ACTIVE" as const,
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
