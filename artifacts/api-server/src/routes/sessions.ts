import { Router, type Request, type Response } from "express";
import { HOTSPOTS, SESSIONS } from "../lib/mockData";

const router = Router({ mergeParams: true });

function buildSession(s: typeof SESSIONS[0]) {
  const hotspot = HOTSPOTS.find(h => h.id === s.hotspotId);
  return { ...s, hotspotName: hotspot?.name ?? s.hotspotName ?? "Unknown" };
}

router.get("/", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  res.json(SESSIONS.filter(s => s.tenantId === tenantId).map(buildSession));
});

router.post("/:sessionId/extend", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  const idx = SESSIONS.findIndex(s => s.tenantId === tenantId && s.id === req.params.sessionId);
  if (idx === -1) { res.status(404).json({ error: "Session not found" }); return; }
  const additionalHours: number = req.body.additionalHours ?? 1;
  const current = new Date(SESSIONS[idx].expiresAt);
  current.setHours(current.getHours() + additionalHours);
  SESSIONS[idx].expiresAt = current.toISOString();
  SESSIONS[idx].durationHours += additionalHours;
  res.json(buildSession(SESSIONS[idx]));
});

router.post("/:sessionId/disconnect", (req: Request, res: Response): void => {
  const { tenantId } = req.params as { tenantId: string };
  const idx = SESSIONS.findIndex(s => s.tenantId === tenantId && s.id === req.params.sessionId);
  if (idx === -1) { res.status(404).json({ error: "Session not found" }); return; }
  SESSIONS[idx].status = "DISCONNECTED" as typeof SESSIONS[0]["status"];
  res.json(buildSession(SESSIONS[idx]));
});

export default router;
