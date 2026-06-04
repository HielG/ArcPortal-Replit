import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { motion } from "framer-motion";
import { ArcPortalLogo } from "@/components/brand/ArcPortalLogo";
import { Loader2, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const POLL_INTERVAL_MS = 2500;
const POLL_TIMEOUT_MS = 40_000;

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
        if (!res.ok) {
          setTimeout(poll, POLL_INTERVAL_MS);
          return;
        }
        const data = (await res.json()) as {
          status: string;
          session?: {
            sessionId: string;
            tenantName: string;
            hotspotName: string;
            durationHours: number;
            speedMbps: number;
            amount: number;
            paymentMethod: string;
            startedAt: string;
            expiresAt: string;
          };
        };

        if (data.status === "PAID" && data.session) {
          stopped = true;
          setLocation(
            `/portal/${tenantSlug}/${hotspotSlug}/success?data=${encodeURIComponent(JSON.stringify(data.session))}`
          );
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
          {error ? (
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
          ) : timedOut ? (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-4">
              <RefreshCw className="w-16 h-16 text-amber-400 mx-auto" />
              <p className="text-lg font-bold text-foreground">Taking longer than expected</p>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                Your payment may still be processing. Please refresh the page or contact support if this takes more than a few minutes.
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
          ) : (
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
      </div>
    </div>
  );
}
