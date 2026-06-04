import { Router, type Request, type Response } from "express";
import {
  db, tenantsTable, hotspotsTable, sessionsTable, transactionsTable, pendingPaymentsTable,
} from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { nanoid } from "../lib/nanoid";

const router = Router();

// ─── Pricing (must match portal/index.tsx calculatePrice) ──────────────────
// Server is the source of truth — client-supplied amount is always discarded.
function calculatePrice(durationHours: number, speedMbps: number): number {
  const baseHourlyRate = 12;
  const speedMultiplier = Math.max(speedMbps / 10, 0.5);
  let durationDiscount = 1;
  if (durationHours >= 24 * 30) durationDiscount = 0.55;
  else if (durationHours >= 24 * 7) durationDiscount = 0.65;
  else if (durationHours >= 24) durationDiscount = 0.75;
  else if (durationHours >= 6) durationDiscount = 0.9;
  return Math.max(10, Math.round(durationHours * baseHourlyRate * speedMultiplier * durationDiscount));
}

// ─── Helpers ───────────────────────────────────────────────────────────────
function xenditAuthHeader(): string {
  const key = process.env["XENDIT_SECRET_KEY"] ?? "";
  return `Basic ${Buffer.from(`${key}:`).toString("base64")}`;
}

const XENDIT_METHOD_MAP: Record<string, string> = {
  GCASH: "GCASH",
  MAYA: "PAYMAYA",
  CARD: "CREDIT_CARD",
};

const VALID_SPEED_STEPS = new Set([2, 5, 10, 20, 30, 50, 75, 100]);
const VALID_PAYMENT_METHODS = new Set(["GCASH", "MAYA", "CARD"]);

// Build the router authorization URL from a hotspot's template, substituting
// {mac}, {ip}, and {redirect} placeholders.
function buildRouterAuthUrl(
  template: string,
  mac: string | null | undefined,
  ip: string | null | undefined,
  originalUrl: string | null | undefined,
): string {
  return template
    .replace("{mac}", encodeURIComponent(mac ?? ""))
    .replace("{ip}", encodeURIComponent(ip ?? ""))
    .replace("{redirect}", encodeURIComponent(originalUrl ?? ""));
}

// ─── POST /portal/:tenantSlug/:hotspotSlug/payment ─────────────────────────
router.post("/:tenantSlug/:hotspotSlug/payment", async (req: Request, res: Response): Promise<void> => {
  const secretKey = process.env["XENDIT_SECRET_KEY"];
  if (!secretKey) {
    res.status(503).json({ error: "Payment gateway not configured. Please contact the operator." });
    return;
  }

  const { tenantSlug, hotspotSlug } = req.params as { tenantSlug: string; hotspotSlug: string };

  const [tenant] = await db.select().from(tenantsTable).where(eq(tenantsTable.slug, tenantSlug));
  if (!tenant) { res.status(404).json({ error: "Tenant not found" }); return; }

  const [hotspot] = await db
    .select()
    .from(hotspotsTable)
    .where(and(eq(hotspotsTable.tenantId, tenant.id), eq(hotspotsTable.slug, hotspotSlug)));
  if (!hotspot) { res.status(404).json({ error: "Hotspot not found" }); return; }

  const {
    durationHours, speedMbps, paymentMethod, voucherCode, frontendBaseUrl,
    deviceMac, deviceIp, originalUrl,
  } = req.body as {
    durationHours: number;
    speedMbps: number;
    paymentMethod: string;
    voucherCode?: string;
    frontendBaseUrl: string;
    deviceMac?: string;
    deviceIp?: string;
    originalUrl?: string;
  };

  if (!durationHours || !speedMbps || !paymentMethod || !frontendBaseUrl) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  if (!Number.isInteger(durationHours) || durationHours < 1 || durationHours > 24 * 30) {
    res.status(400).json({ error: "Invalid durationHours" });
    return;
  }
  if (!VALID_SPEED_STEPS.has(speedMbps)) {
    res.status(400).json({ error: "Invalid speedMbps" });
    return;
  }
  if (!VALID_PAYMENT_METHODS.has(paymentMethod)) {
    res.status(400).json({ error: "Invalid paymentMethod" });
    return;
  }

  // Derive amount server-side — never trust the client
  const amount = calculatePrice(durationHours, speedMbps);

  const pendingId = `pp-${nanoid(12)}`;
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  const base = frontendBaseUrl.replace(/\/$/, "");
  const successUrl = `${base}/portal/${tenantSlug}/${hotspotSlug}/paid?id=${pendingId}`;
  const failureUrl = `${base}/portal/${tenantSlug}/${hotspotSlug}/cancelled`;

  const xenditPaymentMethods = XENDIT_METHOD_MAP[paymentMethod]
    ? [XENDIT_METHOD_MAP[paymentMethod]]
    : undefined;

  const durationLabel = durationHours < 24
    ? `${durationHours} hr${durationHours !== 1 ? "s" : ""}`
    : `${Math.round(durationHours / 24)} day${Math.round(durationHours / 24) !== 1 ? "s" : ""}`;

  let xenditResponse: { id: string; invoice_url: string };
  try {
    const resp = await fetch("https://api.xendit.co/v2/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: xenditAuthHeader() },
      body: JSON.stringify({
        external_id: pendingId,
        amount,
        currency: "PHP",
        description: `WiFi Access — ${durationLabel} @ ${speedMbps} Mbps`,
        success_redirect_url: successUrl,
        failure_redirect_url: failureUrl,
        ...(xenditPaymentMethods ? { payment_methods: xenditPaymentMethods } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!resp.ok) {
      const errBody = await resp.text();
      console.error("Xendit invoice creation failed:", resp.status, errBody);
      res.status(502).json({ error: "Payment gateway error. Please try again." });
      return;
    }

    xenditResponse = await resp.json() as { id: string; invoice_url: string };
  } catch (err) {
    console.error("Xendit request error:", err);
    res.status(502).json({ error: "Payment gateway unreachable. Please try again." });
    return;
  }

  await db.insert(pendingPaymentsTable).values({
    id: pendingId,
    tenantId: tenant.id,
    hotspotId: hotspot.id,
    tenantSlug,
    hotspotSlug,
    xenditInvoiceId: xenditResponse.id,
    xenditInvoiceUrl: xenditResponse.invoice_url,
    durationHours,
    speedMbps,
    amount,
    paymentMethod,
    voucherCode: voucherCode ?? null,
    status: "PENDING",
    deviceMac: deviceMac ?? null,
    deviceIp: deviceIp ?? null,
    originalUrl: originalUrl ?? null,
    expiresAt,
  });

  res.status(201).json({ pendingPaymentId: pendingId, invoiceUrl: xenditResponse.invoice_url });
});

// ─── GET /portal/payment-status/:pendingId ─────────────────────────────────
router.get("/payment-status/:pendingId", async (req: Request, res: Response): Promise<void> => {
  const { pendingId } = req.params as { pendingId: string };

  const [pending] = await db
    .select()
    .from(pendingPaymentsTable)
    .where(eq(pendingPaymentsTable.id, pendingId));

  if (!pending) { res.status(404).json({ error: "Payment not found" }); return; }

  if (pending.status !== "PAID" || !pending.sessionId) {
    res.json({ status: pending.status });
    return;
  }

  const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, pending.sessionId));
  if (!session) { res.json({ status: "PENDING" }); return; }

  const [hotspot] = await db.select().from(hotspotsTable).where(eq(hotspotsTable.id, session.hotspotId));
  const [tenant] = await db.select().from(tenantsTable).where(eq(tenantsTable.id, session.tenantId));

  // Build router auth URL if the hotspot has a template configured
  const routerAuthUrl = hotspot?.routerAuthUrlTemplate
    ? buildRouterAuthUrl(hotspot.routerAuthUrlTemplate, pending.deviceMac, pending.deviceIp, pending.originalUrl)
    : null;

  res.json({
    status: "PAID",
    routerAuthUrl,
    session: {
      sessionId: session.id,
      tenantName: tenant?.name ?? pending.tenantSlug,
      hotspotName: hotspot?.name ?? pending.hotspotSlug,
      durationHours: session.durationHours,
      speedMbps: session.speedMbps,
      amount: session.amount,
      paymentMethod: session.paymentMethod,
      startedAt: session.startedAt.toISOString(),
      expiresAt: session.expiresAt.toISOString(),
    },
  });
});

// ─── POST /portal/:tenantSlug/:hotspotSlug/session ─────────────────────────
router.post("/:tenantSlug/:hotspotSlug/session", async (req: Request, res: Response): Promise<void> => {
  const { tenantSlug, hotspotSlug } = req.params as { tenantSlug: string; hotspotSlug: string };

  const [tenant] = await db.select().from(tenantsTable).where(eq(tenantsTable.slug, tenantSlug));
  if (!tenant) { res.status(404).json({ error: "Tenant not found" }); return; }

  const [hotspot] = await db
    .select()
    .from(hotspotsTable)
    .where(and(eq(hotspotsTable.tenantId, tenant.id), eq(hotspotsTable.slug, hotspotSlug)));
  if (!hotspot) { res.status(404).json({ error: "Hotspot not found" }); return; }

  const { durationHours, speedMbps, paymentMethod, amount, deviceMac, ipAddress } = req.body;

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + durationHours * 3600 * 1000);
  const sessionId = `s-${nanoid(10)}`;

  const [session] = await db
    .insert(sessionsTable)
    .values({
      id: sessionId,
      tenantId: tenant.id,
      hotspotId: hotspot.id,
      deviceMac: deviceMac ?? null,
      ipAddress: ipAddress ?? null,
      speedMbps,
      durationHours,
      amount: amount ?? 0,
      paymentMethod,
      startedAt,
      expiresAt,
      status: "ACTIVE",
    })
    .returning();

  if (amount && amount > 0) {
    await db.insert(transactionsTable).values({
      id: `tx-${nanoid(10)}`,
      tenantId: tenant.id,
      hotspotId: hotspot.id,
      sessionId: session.id,
      amount,
      currency: "PHP",
      paymentMethod,
      status: "SUCCESS",
      reference: `ARC-${Date.now().toString(36).toUpperCase()}`,
    });
  }

  res.status(201).json({
    sessionId: session.id,
    tenantName: tenant.name,
    hotspotName: hotspot.name,
    durationHours,
    speedMbps,
    amount: amount ?? 0,
    paymentMethod,
    startedAt: session.startedAt.toISOString(),
    expiresAt: session.expiresAt.toISOString(),
  });
});

export default router;
