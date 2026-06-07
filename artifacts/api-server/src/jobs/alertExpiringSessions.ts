import { db, sessionsTable, tenantSettingsTable, webhookDeliveryLogsTable } from "@workspace/db";
import { eq, and, gte, lte, sql } from "drizzle-orm";
import { logger } from "../lib/logger";

const DEFAULT_THRESHOLD_MINUTES = 5;
const DEFAULT_INTERVAL_MS = 60_000;

const MAX_WEBHOOK_ATTEMPTS = 5;
const BACKOFF_BASE_MS = 1_000;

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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function logWebhookDelivery(opts: {
  tenantId: string | null;
  webhookUrl: string;
  eventType: string;
  payload: object;
  attempts: number;
  status: "SUCCESS" | "FAILED";
  lastHttpStatus: number | null;
  lastError: string | null;
}): Promise<void> {
  try {
    await db.insert(webhookDeliveryLogsTable).values({
      id: crypto.randomUUID(),
      tenantId: opts.tenantId ?? null,
      webhookUrl: opts.webhookUrl,
      eventType: opts.eventType,
      payload: JSON.stringify(opts.payload),
      attempts: opts.attempts,
      status: opts.status,
      lastHttpStatus: opts.lastHttpStatus ?? null,
      lastError: opts.lastError ?? null,
    });
  } catch (err) {
    logger.error({ err }, "Failed to write webhook delivery log to DB");
  }
}

async function sendWebhook(
  webhookUrl: string,
  sessions: { id: string; tenantId: string; hotspotId: string; expiresAt: Date }[],
  thresholdMinutes: number,
): Promise<void> {
  const tenantId = sessions[0]?.tenantId ?? null;
  const eventType = "sessions_expiring_soon";

  const payload = {
    event: eventType,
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

  let lastHttpStatus: number | null = null;
  let lastError: string | null = null;

  for (let attempt = 1; attempt <= MAX_WEBHOOK_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10_000),
      });

      lastHttpStatus = res.status;

      if (res.ok) {
        logger.info(
          { count: sessions.length, webhookUrl, attempt },
          "Expiry alert webhook delivered",
        );
        await logWebhookDelivery({
          tenantId,
          webhookUrl,
          eventType,
          payload,
          attempts: attempt,
          status: "SUCCESS",
          lastHttpStatus,
          lastError: null,
        });
        return;
      }

      lastError = `HTTP ${res.status}`;
      logger.warn(
        { status: res.status, webhookUrl, attempt, maxAttempts: MAX_WEBHOOK_ATTEMPTS },
        "Expiry alert webhook returned non-OK status",
      );
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      logger.warn(
        { err, webhookUrl, attempt, maxAttempts: MAX_WEBHOOK_ATTEMPTS },
        "Expiry alert webhook request failed",
      );
    }

    if (attempt < MAX_WEBHOOK_ATTEMPTS) {
      const delayMs = BACKOFF_BASE_MS * Math.pow(2, attempt - 1);
      logger.info(
        { webhookUrl, attempt, nextAttemptInMs: delayMs },
        "Retrying webhook after backoff",
      );
      await sleep(delayMs);
    }
  }

  logger.error(
    { webhookUrl, attempts: MAX_WEBHOOK_ATTEMPTS, lastError },
    "Expiry alert webhook permanently failed after all retries",
  );

  await logWebhookDelivery({
    tenantId,
    webhookUrl,
    eventType,
    payload,
    attempts: MAX_WEBHOOK_ATTEMPTS,
    status: "FAILED",
    lastHttpStatus,
    lastError,
  });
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
