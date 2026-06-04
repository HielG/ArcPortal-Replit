import { Router, type Request, type Response } from "express";
import { db, pendingPaymentsTable, sessionsTable, transactionsTable, hotspotsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { nanoid } from "../lib/nanoid";

const router = Router();

// POST /webhooks/xendit
// Xendit posts here after a payment event. Validates the callback token,
// then handles PAID (create session), EXPIRED, and FAILED statuses.
// Always responds 200 immediately after auth check — DB work happens in
// a fire-and-forget async block to avoid Xendit retry storms.
router.post("/xendit", (req: Request, res: Response): void => {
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

  // Respond 200 immediately so Xendit doesn't retry under latency
  res.status(200).json({ received: true });

  // Process in background — errors are logged, not re-thrown
  void processWebhook(req.body as XenditWebhookBody);
});

interface XenditWebhookBody {
  id?: string;
  external_id?: string;
  status?: string;
  payment_method?: string;
  paid_amount?: number;
}

async function processWebhook(body: XenditWebhookBody): Promise<void> {
  const xenditInvoiceId = body.id;
  if (!xenditInvoiceId) return;

  const status = (body.status ?? "").toUpperCase();

  // Only act on terminal statuses
  if (status !== "PAID" && status !== "EXPIRED" && status !== "FAILED") return;

  const [pending] = await db
    .select()
    .from(pendingPaymentsTable)
    .where(eq(pendingPaymentsTable.xenditInvoiceId, xenditInvoiceId));

  if (!pending) return; // Unknown invoice — ignore
  if (pending.status !== "PENDING") return; // Already processed — idempotent

  if (status === "EXPIRED" || status === "FAILED") {
    await db
      .update(pendingPaymentsTable)
      .set({ status: status as "EXPIRED" | "FAILED" })
      .where(eq(pendingPaymentsTable.id, pending.id));
    return;
  }

  // PAID — create session and transaction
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
  // Use the server-stored amount from pending_payments, not Xendit's paid_amount,
  // so the session always reflects what was authorised at invoice creation time.
  const amount = pending.amount;

  try {
    const [session] = await db
      .insert(sessionsTable)
      .values({
        id: sessionId,
        tenantId: pending.tenantId,
        hotspotId: pending.hotspotId,
        speedMbps: pending.speedMbps,
        durationHours: pending.durationHours,
        amount,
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
      amount,
      currency: "PHP",
      paymentMethod: paymentMethod as "GCASH" | "MAYA" | "CARD" | "VOUCHER",
      status: "SUCCESS",
      reference: xenditInvoiceId,
    });

    await db
      .update(pendingPaymentsTable)
      .set({ status: "PAID", sessionId: session.id })
      .where(eq(pendingPaymentsTable.id, pending.id));
  } catch (err) {
    console.error("Xendit webhook processing error:", err);
  }
}

export default router;
