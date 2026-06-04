import { Router, type Request, type Response } from "express";
import { db, pendingPaymentsTable, sessionsTable, transactionsTable, hotspotsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { nanoid } from "../lib/nanoid";

const router = Router();

// POST /webhooks/xendit
// Always responds 200 immediately after auth check — DB work runs in background.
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

  res.status(200).json({ received: true });
  void processWebhook(req.body as XenditWebhookBody);
});

interface XenditWebhookBody {
  id?: string;
  external_id?: string;
  status?: string;
  payment_method?: string;
  paid_amount?: number;
}

// ─── UniFi External Hotspot API ────────────────────────────────────────────
// Documented as of UniFi Network 9.1.105.
// The controller must be reachable from this server (HTTPS, valid cert).
// Endpoint: POST /v1/sites/{siteId}/clients/{clientMac}/actions
// Body:     { "action": "AUTHORIZE_GUEST_ACCESS" }

function normalizeMac(mac: string): string {
  const clean = mac.toLowerCase().replace(/[^a-f0-9]/g, "");
  if (clean.length !== 12) return mac; // not a valid MAC — pass through unchanged
  return clean.replace(/(.{2})(?=.)/g, "$1:");
}

async function authorizeUnifiClient(
  controllerUrl: string,
  apiKey: string,
  siteId: string,
  clientMac: string,
): Promise<void> {
  const mac = normalizeMac(clientMac);
  const base = controllerUrl.replace(/\/$/, "");
  const url = `${base}/v1/sites/${siteId}/clients/${mac}/actions`;

  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ action: "AUTHORIZE_GUEST_ACCESS" }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!resp.ok) {
    const body = await resp.text().catch(() => "");
    throw new Error(`UniFi auth failed ${resp.status}: ${body}`);
  }
}

// ─── Webhook processing ────────────────────────────────────────────────────

async function processWebhook(body: XenditWebhookBody): Promise<void> {
  const xenditInvoiceId = body.id;
  if (!xenditInvoiceId) return;

  const status = (body.status ?? "").toUpperCase();
  if (status !== "PAID" && status !== "EXPIRED" && status !== "FAILED") return;

  const [pending] = await db
    .select()
    .from(pendingPaymentsTable)
    .where(eq(pendingPaymentsTable.xenditInvoiceId, xenditInvoiceId));

  if (!pending) return;
  if (pending.status !== "PENDING") return; // idempotent

  if (status === "EXPIRED" || status === "FAILED") {
    await db
      .update(pendingPaymentsTable)
      .set({ status: status as "EXPIRED" | "FAILED" })
      .where(eq(pendingPaymentsTable.id, pending.id));
    return;
  }

  // ── PAID ──────────────────────────────────────────────────────────────────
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
  const amount = pending.amount; // always use server-stored amount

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

    // ── UniFi server-side access grant ──────────────────────────────────────
    // Fetch the hotspot to check router type; done after recording payment so
    // a UniFi API failure doesn't block the session from being created.
    const [hotspot] = await db
      .select()
      .from(hotspotsTable)
      .where(eq(hotspotsTable.id, pending.hotspotId));

    if (
      hotspot?.routerType === "UNIFI_API" &&
      hotspot.unifiControllerUrl &&
      hotspot.unifiApiKey &&
      pending.deviceMac
    ) {
      const siteId = hotspot.unifiSiteId ?? "default";
      try {
        await authorizeUnifiClient(
          hotspot.unifiControllerUrl,
          hotspot.unifiApiKey,
          siteId,
          pending.deviceMac,
        );
        console.info(`UniFi: authorized ${pending.deviceMac} on site ${siteId}`);
      } catch (unifiErr) {
        // Log but don't fail — the ArcPortal session is already created.
        // The operator can re-authorize manually in UniFi if needed.
        console.error("UniFi access grant failed (session still created):", unifiErr);
      }
    }
  } catch (err) {
    console.error("Xendit webhook processing error:", err);
  }
}

export default router;
