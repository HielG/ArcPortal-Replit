import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArcPortalLogo } from "@/components/brand/ArcPortalLogo";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Card } from "@/components/ui/card";
import { Wifi, Clock, Zap, ShieldCheck, ChevronDown, X, Loader2 } from "lucide-react";
import { useCreatePortalSession } from "@workspace/api-client-react";

const SPEED_STEPS = [2, 5, 10, 20, 30, 50, 75, 100];

function calculatePrice(durationHours: number, speedMbps: number) {
  const baseHourlyRate = 12;
  const speedMultiplier = Math.max(speedMbps / 10, 0.5);
  let durationDiscount = 1;
  if (durationHours >= 24 * 30) durationDiscount = 0.55;
  else if (durationHours >= 24 * 7) durationDiscount = 0.65;
  else if (durationHours >= 24) durationDiscount = 0.75;
  else if (durationHours >= 6) durationDiscount = 0.9;
  return Math.max(10, Math.round(durationHours * baseHourlyRate * speedMultiplier * durationDiscount));
}

type PaymentMethod = "GCASH" | "MAYA" | "CARD";
type DurationMode = "hrs" | "days";

const PAYMENT_METHODS: { id: PaymentMethod; label: string; sub: string; color: string; bg: string }[] = [
  { id: "GCASH", label: "GCash", sub: "Digital wallet", color: "#0070FF", bg: "#EEF4FF" },
  { id: "MAYA", label: "Maya", sub: "Digital wallet", color: "#00B8A9", bg: "#EEFAF9" },
  { id: "CARD", label: "Credit / Debit Card", sub: "Visa, Mastercard", color: "#6B46C1", bg: "#F4F0FF" },
];

export default function PortalIndex() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const tenantSlug = params.tenantSlug || "hvgtec-demo";
  const hotspotSlug = params.hotspotSlug || "arcportal-test";

  const [durationMode, setDurationMode] = useState<DurationMode>("hrs");
  const [durationHrsVal, setDurationHrsVal] = useState(6);
  const [durationDaysVal, setDurationDaysVal] = useState(1);
  const [speedIndex, setSpeedIndex] = useState(2);
  const [voucherOpen, setVoucherOpen] = useState(false);
  const [voucherCode, setVoucherCode] = useState("");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [paymentState, setPaymentState] = useState<"idle" | "processing" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const durationHours = durationMode === "hrs" ? durationHrsVal : durationDaysVal * 24;
  const durationLabel = durationMode === "hrs"
    ? `${durationHrsVal} hr${durationHrsVal !== 1 ? "s" : ""}`
    : `${durationDaysVal} day${durationDaysVal !== 1 ? "s" : ""}`;

  const speedMbps = SPEED_STEPS[speedIndex];
  const price = calculatePrice(durationHours, speedMbps);

  const createSession = useCreatePortalSession();

  function handleConnect() {
    setPaymentOpen(true);
    setPaymentState("idle");
    setErrorMsg("");
    setSelectedMethod(null);
  }

  async function handlePay() {
    if (!selectedMethod) return;
    setPaymentState("processing");
    setErrorMsg("");

    await new Promise((r) => setTimeout(r, 1500));

    const success = Math.random() < 0.9;
    if (!success) {
      setPaymentState("error");
      setErrorMsg("Payment could not be completed. Please try another method.");
      return;
    }

    const fallback = () => {
      const sessionData = {
        sessionId: `ARC-${Date.now().toString(36).toUpperCase()}`,
        tenantName: "HVGTEC Demo",
        hotspotName: hotspotSlug.replace(/-/g, " "),
        durationHours,
        speedMbps,
        amount: price,
        paymentMethod: selectedMethod,
        startedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + durationHours * 3600 * 1000).toISOString(),
      };
      setLocation(`/portal/${tenantSlug}/${hotspotSlug}/success?data=${encodeURIComponent(JSON.stringify(sessionData))}`);
    };

    createSession.mutate(
      {
        tenantSlug,
        hotspotSlug,
        data: {
          durationHours,
          speedMbps,
          paymentMethod: selectedMethod,
          amount: price,
          voucherCode: voucherCode || undefined,
        },
      },
      {
        onSuccess: (session) => {
          setLocation(`/portal/${tenantSlug}/${hotspotSlug}/success?data=${encodeURIComponent(JSON.stringify(session))}`);
        },
        onError: fallback,
      }
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#E8F0FA] flex flex-col md:items-center md:justify-center">
      <div className="w-full max-w-[430px] bg-background min-h-[100dvh] md:min-h-0 md:rounded-3xl md:shadow-2xl md:overflow-hidden flex flex-col">

        {/* Header */}
        <div style={{ background: "linear-gradient(135deg, #0A84FF 0%, #00D4FF 100%)" }} className="pt-12 pb-10 px-6 rounded-b-[2.5rem] shadow-lg">
          <div className="mb-5">
            <ArcPortalLogo variant="light" size="md" />
          </div>
          <h1 className="text-white text-3xl font-black tracking-tight leading-tight mb-1">Welcome!</h1>
          <p className="text-white/90 text-xl font-semibold mb-4">Get Online Now</p>
          <div className="flex items-center text-white/70 text-sm font-medium gap-2">
            <Wifi className="w-4 h-4" />
            <span className="capitalize">{hotspotSlug.replace(/-/g, " ")}</span>
          </div>
        </div>

        <div className="flex-1 px-5 pt-5 pb-8 flex flex-col gap-6">

          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-2.5">
            <Card className="flex flex-col items-center justify-center p-3 rounded-2xl shadow-sm border-0 bg-white">
              <Clock className="w-4 h-4 text-blue-400 mb-1" />
              <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide">Duration</span>
              <span className="text-xs font-bold mt-1 text-center leading-tight">{durationLabel}</span>
            </Card>

            <Card className="flex flex-col items-center justify-center p-3 rounded-2xl shadow-lg border-0 scale-110 z-10" style={{ background: "linear-gradient(135deg, #0A84FF, #00D4FF)" }}>
              <span className="text-[10px] text-white/70 font-bold uppercase tracking-widest mb-1">PRICE</span>
              <span className="text-2xl font-black text-white leading-none">₱{price}</span>
            </Card>

            <Card className="flex flex-col items-center justify-center p-3 rounded-2xl shadow-sm border-0 bg-white">
              <Zap className="w-4 h-4 text-cyan-400 mb-1" />
              <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide">Speed</span>
              <span className="text-xs font-bold mt-1">{speedMbps} Mbps</span>
            </Card>
          </div>

          {/* Sliders */}
          <div className="space-y-6 bg-white rounded-2xl p-5 shadow-sm">

            {/* Duration */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-foreground">Duration</label>

                {/* hrs / days tab switcher */}
                <div className="flex items-center bg-muted rounded-full p-0.5">
                  {(["hrs", "days"] as DurationMode[]).map((mode) => (
                    <button
                      key={mode}
                      data-testid={`tab-duration-${mode}`}
                      onClick={() => setDurationMode(mode)}
                      className="relative px-3 py-1 text-xs font-bold rounded-full transition-colors focus:outline-none"
                      style={durationMode === mode ? {} : { color: "var(--muted-foreground)" }}
                    >
                      {durationMode === mode && (
                        <motion.span
                          layoutId="duration-tab-pill"
                          className="absolute inset-0 rounded-full"
                          style={{ background: "linear-gradient(135deg, #0A84FF, #00D4FF)" }}
                          transition={{ type: "spring", damping: 20, stiffness: 300 }}
                        />
                      )}
                      <span className={`relative z-10 ${durationMode === mode ? "text-white" : ""}`}>
                        {mode}
                      </span>
                    </button>
                  ))}
                </div>

                <span className="text-sm font-bold text-blue-500 min-w-[4rem] text-right">{durationLabel}</span>
              </div>

              <AnimatePresence mode="wait">
                {durationMode === "hrs" ? (
                  <motion.div
                    key="hrs-slider"
                    initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Slider
                      data-testid="slider-duration-hrs"
                      value={[durationHrsVal]}
                      min={1} max={24} step={1}
                      onValueChange={(v) => setDurationHrsVal(v[0])}
                    />
                    <div className="flex justify-between mt-1.5 text-[10px] text-muted-foreground font-medium">
                      <span>1 hr</span>
                      <span>12 hrs</span>
                      <span>24 hrs</span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="days-slider"
                    initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Slider
                      data-testid="slider-duration-days"
                      value={[durationDaysVal]}
                      min={1} max={30} step={1}
                      onValueChange={(v) => setDurationDaysVal(v[0])}
                    />
                    <div className="flex justify-between mt-1.5 text-[10px] text-muted-foreground font-medium">
                      <span>1 day</span>
                      <span>15 days</span>
                      <span>30 days</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Speed */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-foreground">Speed</label>
                <span className="text-sm font-bold text-blue-500">{speedMbps} Mbps</span>
              </div>
              <Slider
                data-testid="slider-speed"
                value={[speedIndex]}
                max={SPEED_STEPS.length - 1}
                step={1}
                onValueChange={(v) => setSpeedIndex(v[0])}
              />
              <div className="flex justify-between text-[10px] text-muted-foreground font-medium">
                <span>2 Mbps</span>
                <span>50 Mbps</span>
                <span>100 Mbps</span>
              </div>
            </div>
          </div>

          {/* Voucher */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <button
              data-testid="button-voucher-toggle"
              onClick={() => setVoucherOpen(!voucherOpen)}
              className="w-full flex items-center justify-between px-5 py-3.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>Have a promo or voucher code?</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${voucherOpen ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {voucherOpen && (
                <motion.div
                  initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-4">
                    <input
                      data-testid="input-voucher"
                      value={voucherCode}
                      onChange={(e) => setVoucherCode(e.target.value)}
                      placeholder="Enter code (e.g. WELCOME10)"
                      className="w-full border border-border rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* CTA */}
          <div className="mt-auto space-y-4">
            <div className="flex items-center justify-center gap-4 text-[11px] font-medium text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-green-500" /> Secure checkout</span>
              <span>•</span>
              <span>Instant access after payment</span>
              <span>•</span>
              <span>No account required</span>
            </div>

            <Button
              data-testid="button-connect-now"
              className="w-full h-14 rounded-2xl text-lg font-black shadow-xl border-0"
              style={{ background: "linear-gradient(135deg, #0A84FF 0%, #00D4FF 100%)" }}
              onClick={handleConnect}
            >
              Connect Now — ₱{price}
            </Button>

            <p className="text-center text-[10px] text-muted-foreground/50 font-medium uppercase tracking-widest">
              Powered by ArcPortal
            </p>
          </div>
        </div>
      </div>

      {/* Payment bottom sheet */}
      <AnimatePresence>
        {paymentOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40"
              onClick={() => paymentState !== "processing" && setPaymentOpen(false)}
            />
            <motion.div
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="fixed bottom-0 left-0 right-0 md:max-w-[430px] md:mx-auto z-50 bg-white rounded-t-3xl shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-border/50">
                <div>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Total · {durationLabel} · {speedMbps} Mbps</p>
                  <p className="text-2xl font-black text-foreground">₱{price}</p>
                </div>
                <button
                  data-testid="button-close-payment"
                  onClick={() => setPaymentOpen(false)}
                  disabled={paymentState === "processing"}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-muted hover:bg-muted/80 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-6 py-5 space-y-3">
                <p className="text-sm font-bold text-foreground mb-1">Choose payment method</p>

                {PAYMENT_METHODS.map((method) => (
                  <button
                    key={method.id}
                    data-testid={`button-method-${method.id.toLowerCase()}`}
                    onClick={() => { setSelectedMethod(method.id); setErrorMsg(""); }}
                    className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${
                      selectedMethod === method.id
                        ? "border-primary shadow-sm scale-[1.01]"
                        : "border-border/50 hover:border-border"
                    }`}
                    style={selectedMethod === method.id ? { borderColor: method.color, backgroundColor: method.bg } : {}}
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0" style={{ background: method.bg, color: method.color }}>
                      {method.label.slice(0, 1)}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-sm text-foreground">{method.label}</p>
                      <p className="text-xs text-muted-foreground">{method.sub}</p>
                    </div>
                    {selectedMethod === method.id && (
                      <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0" style={{ borderColor: method.color }}>
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: method.color }} />
                      </div>
                    )}
                  </button>
                ))}

                <AnimatePresence>
                  {errorMsg && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600 font-medium"
                    >
                      {errorMsg}
                    </motion.div>
                  )}
                </AnimatePresence>

                <Button
                  data-testid="button-pay"
                  className="w-full h-14 rounded-2xl text-base font-black mt-2 shadow-lg border-0"
                  style={selectedMethod ? { background: "linear-gradient(135deg, #0A84FF 0%, #00D4FF 100%)" } : {}}
                  disabled={!selectedMethod || paymentState === "processing"}
                  onClick={handlePay}
                >
                  {paymentState === "processing" ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing secure payment...
                    </span>
                  ) : (
                    `Pay ₱${price}`
                  )}
                </Button>

                <p className="text-center text-[10px] text-muted-foreground/50 font-medium uppercase tracking-widest pb-2">
                  Powered by ArcPortal
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
