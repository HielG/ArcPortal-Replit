import { db, sessionsTable } from "@workspace/db";
import { eq, and, lt, sql } from "drizzle-orm";
import { logger } from "../lib/logger";

async function expireSessions(): Promise<void> {
  try {
    const result = await db
      .update(sessionsTable)
      .set({
        status: "EXPIRED",
        updatedAt: sql`now()`,
      })
      .where(
        and(
          eq(sessionsTable.status, "ACTIVE"),
          lt(sessionsTable.expiresAt, sql`now()`),
        ),
      )
      .returning({ id: sessionsTable.id });

    if (result.length > 0) {
      logger.info({ count: result.length }, "Expired stale sessions");
    }
  } catch (err) {
    logger.error({ err }, "Failed to expire sessions");
  }
}

export function startSessionExpiryJob(): void {
  expireSessions();
  const intervalMs = 60_000;
  setInterval(expireSessions, intervalMs);
  logger.info({ intervalMs }, "Session expiry job started");
}
