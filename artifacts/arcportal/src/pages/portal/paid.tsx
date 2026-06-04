import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { motion } from "framer-motion";
import { ArcPortalLogo } from "@/components/brand/ArcPortalLogo";
import { Loader2, AlertCircle, RefreshCw, Wifi, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

const POLL_INTERVAL_MS = 2500;
const POLL_TIMEOUT_MS = 40_000;
const ROUTER_REDIRECT_DELAY_MS = 3_000;

interface SessionData {
  sessionId: string;
  tenantName: string;
  hotspotName: string;
  durationHours: number;
  speedMbps: number;
  amount: number;
  paymentMethod: string;
  startedAt: string;
  expiresAt: string;
}

export default function PortalPaid() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const [location] = useLocation();
  const tenantSlug = params.tenantSlug ?? "hvgtec-demo";
  const hotspotSlug = params.hotspotSlug ?? "arcportal-test";

  const qs = new URLSearchParams(location.split("?")[1] ?? "");
  const pendingId = qs.get("id") ?? qs.get("pid") ?? "";

  const [timedOut, setTimedOut] = useState(false);
  const [error, setError] = useState("");
  const [routerAuthUrl, setRouterAuthUrl] = useState<string | null>(null);
  const [session, setSession] = useState<SessionData | null>(null);
  const [countdown, setCountdown] = useState(ROUTER_REDIRECT_DELAY_MS / 1000);

  // Auto-redirect to router after countdown when routerAuthUrl is present
  useEffect(() => {
    if (!routerAuthUrl) return;
    if (countdown <= 0) {
      window.location.href = routerAuthUrl;
      return;
    }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [routerAuthUrl, countdown]);

  useEffect(() => {
    if (!pendingId) {
      setError("Missing payment reference. Please contact support.");
      return;
    }

    const started = Date.now();
    let stopped = false;

    async function poll() {
      if (stopped) return;
      if (Date.now() - started > POLL_TIMEOUT_MS) {
        setTimedOut(true);
        return;
      }

      try {
        const res = await fetch(`/api/portal/payment-status/${pendingId}`);
        if (!res.ok) { setTimeout(poll, POLL_INTERVAL_MS); return; }

        const data = await res.json() as {
          status: string;
          routerAuthUrl?: string | null;
          session?: SessionData;
        };

        if (data.status === "PAID" && data.session) {
          stopped = true;
          if (data.routerAuthUrl) {
            // Router integration active — show activate screen, then redirect
            setRouterAuthUrl(data.routerAuthUrl);
            setSession(data.session);
          } else {
            // No router — go straight to success page
            setLocation(
              `/portal/${tenantSlug}/${hotspotSlug}/success?data=${encodeURIComponent(JSON.stringify(data.session))}`
            );
          }
          return;
        }

        if (data.status === "FAILED" || data.status === "EXPIRED") {
          stopped = true;
          setLocation(`/portal/${tenantSlug}/${hotspotSlug}/cancelled`);
          return;
        }

        setTimeout(poll, POLL_INTERVAL_MS);
      } catch {
        setTimeout(poll, POLL_INTERVAL_MS);
      }
    }

    poll();
    return () => { stopped = true; };
  }, [pendingId, tenantSlug, hotspotSlug, setLocation]);

  return (
    <div className="min-h-[100dvh] bg-[#E8F0FA] flex flex-col md:items-center md:justify-center">
      <div className="w-full max-w-[430px] bg-background min-h-[100dvh] md:min-h-0 md:rounded-3xl md:shadow-2xl md:overflow-hidden flex flex-col">

        <div style={{ background: "linear-gradient(135deg, #0A84FF 0%, #00D4FF 100%)" }} className="pt-10 pb-6 px-6 text-center">
          <ArcPortalLogo variant="light" size="sm" className="justify-center mb-4" />
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-6 pb-12 -mt-4">

          {/* Router activation screen */}
          {routerAuthUrl && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-6 w-full">
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <Wifi className="w-10 h-10 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-black text-foreground mb-1">Payment confirmed!</p>
                {session && (
                  <p className="text-sm text-muted-foreground">
                    {session.durationHours < 24
                      ? `${session.durationHours} hr${session.durationHours !== 1 ? "s" : ""}`
                      : `${Math.round(session.durationHours / 24)} day${Math.round(session.durationHours / 24) !== 1 ? "s" : ""}`
                    } @ {session.speedMbps} Mbps · ₱{session.amount}
                  </p>
                )}
              </div>

              <div className="bg-blue-50 rounded-2xl p-4 text-sm text-blue-700 font-medium">
                Activating your internet access in <span className="font-black text-blue-900">{countdown}s</span>…
              </div>

              <Button
                onClick={() => { window.location.href = routerAuthUrl; }}
                className="w-full h-14 rounded-2xl font-bold text-base border-0 flex items-center justify-center gap-2"
                style={{ background: "linear-gradient(135deg, #0A84FF 0%, #00D4FF 100%)" }}
              >
                <ExternalLink className="w-5 h-5" />
                Activate Internet Now
              </Button>

              <p className="text-xs text-muted-foreground/60">
                You will be redirected to your router to complete activation.
              </p>
            </motion.div>
          )}

          {/* Error state */}
          {!routerAuthUrl && error && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-4">
              <AlertCircle className="w-16 h-16 text-red-400 mx-auto" />
              <p className="text-lg font-bold text-foreground">Something went wrong</p>
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button onClick={() => setLocation(`/portal/${tenantSlug}/${hotspotSlug}`)}
                className="w-full h-12 rounded-2xl font-bold border-0"
                style={{ background: "linear-gradient(135deg, #0A84FF 0%, #00D4FF 100%)" }}>
                Try again
              </Button>
            </motion.div>
          )}

          {/* Timed out state */}
          {!routerAuthUrl && !error && timedOut && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-4">
              <RefreshCw className="w-16 h-16 text-amber-400 mx-auto" />
              <p className="text-lg font-bold text-foreground">Taking longer than expected</p>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                Your payment may still be processing. Please refresh or contact support if this continues.
              </p>
              <Button onClick={() => window.location.reload()}
                className="w-full h-12 rounded-2xl font-bold border-0"
                style={{ background: "linear-gradient(135deg, #0A84FF 0%, #00D4FF 100%)" }}>
                Refresh
              </Button>
              <button onClick={() => setLocation(`/portal/${tenantSlug}/${hotspotSlug}`)}
                className="text-sm text-muted-foreground underline underline-offset-2 block mx-auto">
                Start over
              </button>
            </motion.div>
          )}

          {/* Polling / waiting state */}
          {!routerAuthUrl && !error && !timedOut && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-5">
              <div className="w-20 h-20 rounded-full bg-white shadow-lg flex items-center justify-center mx-auto">
                <Loader2 className="w-10 h-10 animate-spin" style={{ color: "#0A84FF" }} />
              </div>
              <div>
                <p className="text-xl font-black text-foreground mb-1">Confirming payment…</p>
                <p className="text-sm text-muted-foreground">This only takes a moment.</p>
              </div>
              <p className="text-xs text-muted-foreground/60 uppercase tracking-widest font-medium">
                Do not close this page
              </p>
            </motion.div>
          )}

        </div>
        <p className="text-center text-[10px] text-muted-foreground/50 font-medium uppercase tracking-widest pb-6">
          Powered by HVGTEC
        </p>
      </div>
    </div>
  );
}
