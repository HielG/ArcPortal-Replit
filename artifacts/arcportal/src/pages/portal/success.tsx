import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArcPortalLogo } from "@/components/brand/ArcPortalLogo";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Wifi, Clock, Zap, CreditCard, Globe } from "lucide-react";

function formatDuration(hours: number) {
  if (hours < 24) return `${hours} Hour${hours !== 1 ? "s" : ""}`;
  if (hours < 24 * 7) return `${Math.round(hours / 24)} Day${Math.round(hours / 24) !== 1 ? "s" : ""}`;
  if (hours < 24 * 30) return `${Math.round(hours / 168)} Week${Math.round(hours / 168) !== 1 ? "s" : ""}`;
  return `${Math.round(hours / 720)} Month${Math.round(hours / 720) !== 1 ? "s" : ""}`;
}

function formatCountdown(ms: number) {
  const totalSecs = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSecs / 3600);
  const m = Math.floor((totalSecs % 3600) / 60);
  const s = totalSecs % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

const METHOD_LABELS: Record<string, string> = {
  GCASH: "GCash",
  MAYA: "Maya",
  CARD: "Credit / Debit Card",
  VOUCHER: "Voucher",
};

export default function PortalSuccess() {
  const [location] = useLocation();
  const [, setLoc] = useLocation();

  const params = new URLSearchParams(location.split("?")[1] ?? "");
  const rawData = params.get("data");

  let session: {
    sessionId: string;
    tenantName: string;
    hotspotName: string;
    durationHours: number;
    speedMbps: number;
    amount: number;
    paymentMethod: string;
    startedAt: string;
    expiresAt: string;
  } | null = null;

  try {
    if (rawData) session = JSON.parse(decodeURIComponent(rawData));
  } catch {
    session = null;
  }

  if (!session) {
    session = {
      sessionId: `ARC-${Date.now().toString(36).toUpperCase()}`,
      tenantName: "HVGTEC Demo",
      hotspotName: "ArcPortal Test",
      durationHours: 6,
      speedMbps: 10,
      amount: 99,
      paymentMethod: "GCASH",
      startedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
    };
  }

  const expiresAt = new Date(session.expiresAt).getTime();
  const [remaining, setRemaining] = useState(expiresAt - Date.now());

  useEffect(() => {
    const timer = setInterval(() => setRemaining(expiresAt - Date.now()), 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  return (
    <div className="min-h-[100dvh] bg-[#E8F0FA] flex flex-col md:items-center md:justify-center">
      <div className="w-full max-w-[430px] bg-background min-h-[100dvh] md:min-h-0 md:rounded-3xl md:shadow-2xl md:overflow-hidden flex flex-col">

        {/* Header */}
        <div style={{ background: "linear-gradient(135deg, #0A84FF 0%, #00D4FF 100%)" }} className="pt-10 pb-6 px-6 text-center">
          <ArcPortalLogo variant="light" size="sm" className="justify-center mb-4" />
        </div>

        <div className="flex-1 px-6 pb-8 flex flex-col items-center -mt-8">
          {/* Success icon */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", damping: 14, stiffness: 260, delay: 0.1 }}
            className="w-20 h-20 rounded-full bg-white shadow-xl flex items-center justify-center mb-5"
          >
            <CheckCircle2 className="w-11 h-11 text-green-500" strokeWidth={2.5} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="text-center mb-6"
          >
            <h1 className="text-3xl font-black text-foreground mb-1">You're connected!</h1>
            <p className="text-muted-foreground text-sm">{session.tenantName} · {session.hotspotName}</p>
          </motion.div>

          {/* Countdown */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.35 }}
            className="w-full bg-white rounded-3xl shadow-sm p-5 mb-4 text-center"
          >
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-widest mb-2">Time Remaining</p>
            <p className="text-5xl font-black tracking-tight font-mono" style={{ color: "#0A84FF" }} data-testid="text-countdown">
              {formatCountdown(remaining)}
            </p>
            <p className="text-xs text-muted-foreground mt-2">Your access will automatically expire when the timer ends.</p>
          </motion.div>

          {/* Session details */}
          <motion.div
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
            className="w-full bg-white rounded-3xl shadow-sm p-5 mb-4 space-y-3"
          >
            <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-3">Session Summary</p>

            {[
              { icon: Clock, label: "Duration", value: formatDuration(session.durationHours) },
              { icon: Zap, label: "Speed", value: `${session.speedMbps} Mbps` },
              { icon: CreditCard, label: "Amount Paid", value: `₱${session.amount.toLocaleString()}` },
              { icon: Wifi, label: "Payment Method", value: METHOD_LABELS[session.paymentMethod] ?? session.paymentMethod },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{label}</span>
                </div>
                <span className="text-sm font-bold text-foreground">{value}</span>
              </div>
            ))}

            <div className="pt-2 border-t border-border/50">
              <p className="text-xs text-muted-foreground/60">Session ID</p>
              <p className="text-xs font-mono text-muted-foreground truncate" data-testid="text-session-id">{session.sessionId}</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}
            className="w-full"
          >
            <Button
              data-testid="button-browse"
              className="w-full h-14 rounded-2xl text-base font-black shadow-lg border-0"
              style={{ background: "linear-gradient(135deg, #0A84FF 0%, #00D4FF 100%)" }}
              onClick={() => window.location.href = "https://www.google.com"}
            >
              <Globe className="w-5 h-5 mr-2" />
              Browse the Internet
            </Button>
            <p className="text-center text-[10px] text-muted-foreground/50 font-medium uppercase tracking-widest mt-4">
              Powered by ArcPortal
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
