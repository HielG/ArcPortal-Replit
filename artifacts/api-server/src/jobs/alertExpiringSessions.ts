import { db, sessionsTable } from "@workspace/db";
import { eq, and, gte, lte, sql } from "drizzle-orm";
import { logger } from "../lib/logger";

const DEFAULT_THRESHOLD_MINUTES = 5;
const DEFAULT_INTERVAL_MS = 60_000;

const alertedSessionIds = new Set<string>();

function getThresholdMinutes(): number {
  const raw = process.env["EXPIRY_ALERT_THRESHOLD_MINUTES"];
  if (!raw) return DEFAULT_THRESHOLD_MINUTES;
  const parsed = Number(raw);
  if (Number.isNaN(parsed) || parsed <= 0) {
    logger.warn(
      { raw },
      "Invalid EXPIRY_ALERT_THRESHOLD_MINUTES; using default of 5",
    );
    return DEFAULT_THRESHOLD_MINUTES;
  }
  return parsed;
}

async function sendWebhook(
  webhookUrl: string,
  sessions: { id: string; hotspotId: string; expiresAt: Date }[],
  thresholdMinutes: number,
): Promise<void> {
  const payload = {
    event: "sessions_expiring_soon",
    thresholdMinutes,
    count: sessions.length,
    sessions: sessions.map((s) => ({
      id: s.id,
      hotspotId: s.hotspotId,
      expiresAt: s.expiresAt.toISOString(),
    })),
    timestamp: new Date().toISOString(),
  };

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      logger.warn(
        { status: res.status, webhookUrl },
        "Expiry alert webhook returned non-OK status",
      );
    } else {
      logger.info(
        { count: sessions.length, webhookUrl },
        "Expiry alert webhook delivered",
      );
    }
  } catch (err) {
    logger.error({ err, webhookUrl }, "Failed to deliver expiry alert webhook");
  }
}

async function alertExpiringSessions(): Promise<void> {
  const thresholdMinutes = getThresholdMinutes();
  const webhookUrl = process.env["EXPIRY_ALERT_WEBHOOK_URL"] ?? null;

  try {
    const sessions = await db
      .select({
        id: sessionsTable.id,
        hotspotId: sessionsTable.hotspotId,
        expiresAt: sessionsTable.expiresAt,
      })
      .from(sessionsTable)
      .where(
        and(
          eq(sessionsTable.status, "ACTIVE"),
          gte(sessionsTable.expiresAt, sql`now()`),
          lte(
            sessionsTable.expiresAt,
            sql`now() + (${thresholdMinutes} || ' minutes')::interval`,
          ),
        ),
      );

    const newSessions = sessions.filter((s) => !alertedSessionIds.has(s.id));

    if (newSessions.length === 0) return;

    for (const s of newSessions) {
      alertedSessionIds.add(s.id);
    }

    logger.warn(
      {
        count: newSessions.length,
        thresholdMinutes,
        sessions: newSessions.map((s) => ({
          id: s.id,
          hotspotId: s.hotspotId,
          expiresAt: s.expiresAt.toISOString(),
        })),
      },
      "Sessions expiring soon",
    );

    if (webhookUrl) {
      await sendWebhook(webhookUrl, newSessions, thresholdMinutes);
    }

    pruneAlertedSet(sessions.map((s) => s.id));
  } catch (err) {
    logger.error({ err }, "Failed to check for expiring sessions");
  }
}

function pruneAlertedSet(currentlyExpiringSoonIds: string[]): void {
  const currentSet = new Set(currentlyExpiringSoonIds);
  for (const id of alertedSessionIds) {
    if (!currentSet.has(id)) {
      alertedSessionIds.delete(id);
    }
  }
}

export function startSessionExpiryAlertJob(): void {
  const thresholdMinutes = getThresholdMinutes();
  const webhookUrl = process.env["EXPIRY_ALERT_WEBHOOK_URL"] ?? null;

  alertExpiringSessions();
  setInterval(alertExpiringSessions, DEFAULT_INTERVAL_MS);

  logger.info(
    { thresholdMinutes, webhookConfigured: webhookUrl !== null },
    "Session expiry alert job started",
  );
}
