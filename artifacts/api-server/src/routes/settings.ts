import { Router, type Request, type Response } from "express";
import { db, tenantSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router({ mergeParams: true });

function serializeSettings(s: typeof tenantSettingsTable.$inferSelect) {
  return {
    tenantId: s.tenantId,
    expiryAlertThresholdMinutes: s.expiryAlertThresholdMinutes,
    expiryAlertWebhookUrl: s.expiryAlertWebhookUrl,
    updatedAt: s.updatedAt.toISOString(),
  };
}

router.get("/", async (req: Request, res: Response): Promise<void> => {
  const { tenantId } = req.params as { tenantId: string };

  const [row] = await db
    .select()
    .from(tenantSettingsTable)
    .where(eq(tenantSettingsTable.tenantId, tenantId));

  if (!row) {
    res.json({
      tenantId,
      expiryAlertThresholdMinutes: 5,
      expiryAlertWebhookUrl: null,
      updatedAt: new Date().toISOString(),
    });
    return;
  }

  res.json(serializeSettings(row));
});

router.put("/", async (req: Request, res: Response): Promise<void> => {
  const { tenantId } = req.params as { tenantId: string };
  const { expiryAlertThresholdMinutes, expiryAlertWebhookUrl } = req.body as {
    expiryAlertThresholdMinutes?: unknown;
    expiryAlertWebhookUrl?: unknown;
  };

  const threshold =
    typeof expiryAlertThresholdMinutes === "number" && expiryAlertThresholdMinutes > 0
      ? Math.round(expiryAlertThresholdMinutes)
      : undefined;

  if (threshold === undefined) {
    res.status(400).json({ error: "expiryAlertThresholdMinutes must be a positive number" });
    return;
  }

  const webhookUrl =
    typeof expiryAlertWebhookUrl === "string" && expiryAlertWebhookUrl.trim() !== ""
      ? expiryAlertWebhookUrl.trim()
      : null;

  const [updated] = await db
    .insert(tenantSettingsTable)
    .values({
      tenantId,
      expiryAlertThresholdMinutes: threshold,
      expiryAlertWebhookUrl: webhookUrl,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: tenantSettingsTable.tenantId,
      set: {
        expiryAlertThresholdMinutes: threshold,
        expiryAlertWebhookUrl: webhookUrl,
        updatedAt: new Date(),
      },
    })
    .returning();

  res.json(serializeSettings(updated));
});

export default router;
