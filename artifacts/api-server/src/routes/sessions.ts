import { Router } from "express";
import { HOTSPOTS, SESSIONS } from "../lib/mockData";
import { nanoid } from "../lib/nanoid";

const router = Router({ mergeParams: true });

function buildSession(s: typeof SESSIONS[0]) {
  const hotspot = HOTSPOTS.find(h => h.id === s.hotspotId);
  return {
    ...s,
    hotspotName: hotspot?.name ?? s.hotspotName ?? "Unknown",
  };
}

// GET /api/tenants/:tenantId/sessions
router.get("/", (req, res) => {
  const sessions = SESSIONS.filter(s => s.tenantId === req.params.tenantId);
  res.json(sessions.map(buildSession));
});

// POST /api/tenants/:tenantId/sessions/:sessionId/extend
router.post("/:sessionId/extend", (req, res) => {
  const idx = SESSIONS.findIndex(
    s => s.tenantId === req.params.tenantId && s.id === req.params.sessionId
  );
  if (idx === -1) return res.status(404).json({ error: "Session not found" });
  const { additionalHours } = req.body;
  const current = new Date(SESSIONS[idx].expiresAt);
  current.setHours(current.getHours() + (additionalHours ?? 1));
  SESSIONS[idx].expiresAt = current.toISOString();
  SESSIONS[idx].durationHours += additionalHours ?? 1;
  res.json(buildSession(SESSIONS[idx]));
});

// POST /api/tenants/:tenantId/sessions/:sessionId/disconnect
router.post("/:sessionId/disconnect", (req, res) => {
  const idx = SESSIONS.findIndex(
    s => s.tenantId === req.params.tenantId && s.id === req.params.sessionId
  );
  if (idx === -1) return res.status(404).json({ error: "Session not found" });
  SESSIONS[idx].status = "DISCONNECTED";
  res.json(buildSession(SESSIONS[idx]));
});

export default router;
