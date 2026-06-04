import { Router, type Request, type Response } from "express";
import { db, pendingPaymentsTable, sessionsTable, transactionsTable, hotspotsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { nanoid } from "../lib/nanoid";

const router = Router();

// POST /webhooks/xendit
// Xendit posts here after a payment completes. Validates the callback token,
// then marks the pending payment PAID and creates the session + transaction.
router.post("/xendit", async (req: Request, res: Response): Promise<void> => {
  const webhookToken = process.env["XENDIT_WEBHOOK_TOKEN"];
  if (!webhookToken) {
    res.status(500).json({ error: "Webhook token not configured" });
    return;
  }

  const callbackToken = req.headers["x-callback-token"] as string | undefined;
  if (!callbackToken || callbackToken !== webhookToken) {
    res.status(401).json({ error: "Invalid callback token" });
    return;
  }

  const body = req.body as {
    id?: string;
    external_id?: string;
    status?: string;
    payment_method?: string;
    paid_amount?: number;
  };

  // Only act on PAID events — other statuses (EXPIRED, etc.) are handled separately
  if (body.status !== "PAID") {
    res.status(200).json({ received: true });
    return;
  }

  const xenditInvoiceId = body.id;
  if (!xenditInvoiceId) {
    res.status(400).json({ error: "Missing invoice id" });
    return;
  }

  const [pending] = await db
    .select()
    .from(pendingPaymentsTable)
    .where(eq(pendingPaymentsTable.xenditInvoiceId, xenditInvoiceId));

  if (!pending) {
    // Unknown invoice — return 200 so Xendit doesn't retry forever
    res.status(200).json({ received: true, note: "Unknown invoice" });
    return;
  }

  if (pending.status !== "PENDING") {
    // Already processed (duplicate webhook) — idempotent success
    res.status(200).json({ received: true, alreadyProcessed: true });
    return;
  }

  // Map Xendit payment method back to our enum
  const xenditMethod = (body.payment_method ?? "").toUpperCase();
  const methodMap: Record<string, string> = {
    GCASH: "GCASH",
    PAYMAYA: "MAYA",
    CREDIT_CARD: "CARD",
    DEBIT_CARD: "CARD",
    OTC: "CARD",
  };
  const paymentMethod = methodMap[xenditMethod] ?? pending.paymentMethod;

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + pending.durationHours * 3600 * 1000);
  const sessionId = `s-${nanoid(10)}`;
  const actualAmount = body.paid_amount ?? pending.amount;

  const [session] = await db
    .insert(sessionsTable)
    .values({
      id: sessionId,
      tenantId: pending.tenantId,
      hotspotId: pending.hotspotId,
      speedMbps: pending.speedMbps,
      durationHours: pending.durationHours,
      amount: actualAmount,
      paymentMethod: paymentMethod as "GCASH" | "MAYA" | "CARD" | "VOUCHER",
      startedAt,
      expiresAt,
      status: "ACTIVE",
    })
    .returning();

  await db.insert(transactionsTable).values({
    id: `tx-${nanoid(10)}`,
    tenantId: pending.tenantId,
    hotspotId: pending.hotspotId,
    sessionId: session.id,
    amount: actualAmount,
    currency: "PHP",
    paymentMethod: paymentMethod as "GCASH" | "MAYA" | "CARD" | "VOUCHER",
    status: "SUCCESS",
    reference: xenditInvoiceId,
  });

  await db
    .update(pendingPaymentsTable)
    .set({ status: "PAID", sessionId: session.id })
    .where(eq(pendingPaymentsTable.id, pending.id));

  res.status(200).json({ received: true, sessionId: session.id });
});

export default router;
