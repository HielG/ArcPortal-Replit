import { db, sessionsTable, tenantSettingsTable } from "@workspace/db";
import { eq, and, gte, lte, sql } from "drizzle-orm";
import { logger } from "../lib/logger";

const DEFAULT_THRESHOLD_MINUTES = 5;
const DEFAULT_INTERVAL_MS = 60_000;

const alertedSessionIds = new Set<string>();

async function getTenantSettings(): Promise<
  Map<string, { thresholdMinutes: number; webhookUrl: string | null }>
> {
  const rows = await db.select().from(tenantSettingsTable);
  const map = new Map<string, { thresholdMinutes: number; webhookUrl: string | null }>();
  for (const row of rows) {
    map.set(row.tenantId, {
      thresholdMinutes: row.expiryAlertThresholdMinutes,
      webhookUrl: row.expiryAlertWebhookUrl ?? null,
    });
  }
  return map;
}

function getEnvThresholdMinutes(): number {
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
  sessions: { id: string; tenantId: string; hotspotId: string; expiresAt: Date }[],
  thresholdMinutes: number,
): Promise<void> {
  const payload = {
    event: "sessions_expiring_soon",
    thresholdMinutes,
    count: sessions.length,
    sessions: sessions.map((s) => ({
      id: s.id,
      tenantId: s.tenantId,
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
  try {
    const tenantSettings = await getTenantSettings();
    const envThreshold = getEnvThresholdMinutes();
    const envWebhookUrl = process.env["EXPIRY_ALERT_WEBHOOK_URL"] ?? null;

    const maxThreshold = Math.max(
      envThreshold,
      ...Array.from(tenantSettings.values()).map((s) => s.thresholdMinutes),
    );

    const sessions = await db
      .select({
        id: sessionsTable.id,
        tenantId: sessionsTable.tenantId,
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
            sql`now() + (${maxThreshold} || ' minutes')::interval`,
          ),
        ),
      );

    const sessionsByTenant = new Map<
      string,
      { id: string; tenantId: string; hotspotId: string; expiresAt: Date }[]
    >();
    for (const s of sessions) {
      const arr = sessionsByTenant.get(s.tenantId) ?? [];
      arr.push(s);
      sessionsByTenant.set(s.tenantId, arr);
    }

    const withinTenantThresholdIds = new Set<string>();

    for (const [tenantId, tenantSessions] of sessionsByTenant) {
      const settings = tenantSettings.get(tenantId);
      const thresholdMinutes = settings?.thresholdMinutes ?? envThreshold;
      const webhookUrl = settings?.webhookUrl ?? envWebhookUrl;

      const thresholdMs = thresholdMinutes * 60 * 1000;
      const now = Date.now();

      const expiringSoon = tenantSessions.filter(
        (s) => s.expiresAt.getTime() - now <= thresholdMs,
      );

      for (const s of expiringSoon) {
        withinTenantThresholdIds.add(s.id);
      }

      const newSessions = expiringSoon.filter((s) => !alertedSessionIds.has(s.id));
      if (newSessions.length === 0) continue;

      for (const s of newSessions) {
        alertedSessionIds.add(s.id);
      }

      logger.warn(
        {
          tenantId,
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
    }

    pruneAlertedSet([...withinTenantThresholdIds]);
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
  alertExpiringSessions();
  setInterval(alertExpiringSessions, DEFAULT_INTERVAL_MS);

  logger.info(
    { webhookEnvConfigured: Boolean(process.env["EXPIRY_ALERT_WEBHOOK_URL"]) },
    "Session expiry alert job started (thresholds and webhooks loaded from DB per tenant)",
  );
}
