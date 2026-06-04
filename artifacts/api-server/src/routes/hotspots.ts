import { Router } from "express";
import { HOTSPOTS, SESSIONS } from "../lib/mockData";
import { nanoid } from "../lib/nanoid";

const router = Router({ mergeParams: true });

function buildHotspot(h: typeof HOTSPOTS[0]) {
  const activeSessions = SESSIONS.filter(s => s.hotspotId === h.id && s.status === "ACTIVE");
  const revenueToday = activeSessions.reduce((sum, s) => sum + s.amount, 0);
  return {
    ...h,
    activeUsers: activeSessions.length,
    revenueToday,
    portalUrl: `/portal/${h.tenantId === "t1" ? "hvgtec-demo" : h.tenantId}/${h.slug}`,
  };
}

// GET /api/tenants/:tenantId/hotspots
router.get("/", (req, res) => {
  const tenantHotspots = HOTSPOTS.filter(h => h.tenantId === req.params.tenantId);
  res.json(tenantHotspots.map(buildHotspot));
});

// GET /api/tenants/:tenantId/hotspots/by-slug/:hotspotSlug
router.get("/by-slug/:hotspotSlug", (req, res) => {
  const h = HOTSPOTS.find(
    hs => hs.tenantId === req.params.tenantId && hs.slug === req.params.hotspotSlug
  );
  if (!h) return res.status(404).json({ error: "Hotspot not found" });
  res.json(buildHotspot(h));
});

// GET /api/tenants/:tenantId/hotspots/:hotspotId
router.get("/:hotspotId", (req, res) => {
  const h = HOTSPOTS.find(
    hs => hs.tenantId === req.params.tenantId && hs.id === req.params.hotspotId
  );
  if (!h) return res.status(404).json({ error: "Hotspot not found" });
  res.json(buildHotspot(h));
});

// POST /api/tenants/:tenantId/hotspots
router.post("/", (req, res) => {
  const { name, slug, location, status = "ONLINE" } = req.body;
  const newHotspot = {
    id: `h-${nanoid(8)}`,
    tenantId: req.params.tenantId,
    name,
    slug,
    location,
    status: status as "ONLINE" | "OFFLINE" | "DEGRADED",
    createdAt: new Date().toISOString(),
  };
  HOTSPOTS.push(newHotspot);
  res.status(201).json(buildHotspot(newHotspot));
});

// PATCH /api/tenants/:tenantId/hotspots/:hotspotId
router.patch("/:hotspotId", (req, res) => {
  const idx = HOTSPOTS.findIndex(
    h => h.tenantId === req.params.tenantId && h.id === req.params.hotspotId
  );
  if (idx === -1) return res.status(404).json({ error: "Hotspot not found" });
  const { name, location, status } = req.body;
  if (name !== undefined) HOTSPOTS[idx].name = name;
  if (location !== undefined) HOTSPOTS[idx].location = location;
  if (status !== undefined) HOTSPOTS[idx].status = status;
  res.json(buildHotspot(HOTSPOTS[idx]));
});

// DELETE /api/tenants/:tenantId/hotspots/:hotspotId
router.delete("/:hotspotId", (req, res) => {
  const idx = HOTSPOTS.findIndex(
    h => h.tenantId === req.params.tenantId && h.id === req.params.hotspotId
  );
  if (idx === -1) return res.status(404).json({ error: "Hotspot not found" });
  HOTSPOTS.splice(idx, 1);
  res.status(204).send();
});

export default router;
