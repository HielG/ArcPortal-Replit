import { Router, type Request, type Response } from "express";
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

router.get("/", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  const tenantHotspots = HOTSPOTS.filter(h => h.tenantId === tenantId);
  res.json(tenantHotspots.map(buildHotspot));
});

router.get("/by-slug/:hotspotSlug", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  const h = HOTSPOTS.find(hs => hs.tenantId === tenantId && hs.slug === req.params.hotspotSlug);
  if (!h) { res.status(404).json({ error: "Hotspot not found" }); return; }
  res.json(buildHotspot(h));
});

router.get("/:hotspotId", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  const h = HOTSPOTS.find(hs => hs.tenantId === tenantId && hs.id === req.params.hotspotId);
  if (!h) { res.status(404).json({ error: "Hotspot not found" }); return; }
  res.json(buildHotspot(h));
});

router.post("/", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  const { name, slug, location, status = "ONLINE" } = req.body;
  const newHotspot = {
    id: `h-${nanoid(8)}`,
    tenantId,
    name,
    slug,
    location,
    status: status as "ONLINE" | "OFFLINE" | "DEGRADED",
    createdAt: new Date().toISOString(),
  };
  HOTSPOTS.push(newHotspot);
  res.status(201).json(buildHotspot(newHotspot));
});

router.patch("/:hotspotId", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  const idx = HOTSPOTS.findIndex(h => h.tenantId === tenantId && h.id === req.params.hotspotId);
  if (idx === -1) { res.status(404).json({ error: "Hotspot not found" }); return; }
  const { name, location, status } = req.body;
  if (name !== undefined) HOTSPOTS[idx].name = name;
  if (location !== undefined) HOTSPOTS[idx].location = location;
  if (status !== undefined) HOTSPOTS[idx].status = status;
  res.json(buildHotspot(HOTSPOTS[idx]));
});

router.delete("/:hotspotId", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  const idx = HOTSPOTS.findIndex(h => h.tenantId === tenantId && h.id === req.params.hotspotId);
  if (idx === -1) { res.status(404).json({ error: "Hotspot not found" }); return; }
  HOTSPOTS.splice(idx, 1);
  res.status(204).send();
});

export default router;
