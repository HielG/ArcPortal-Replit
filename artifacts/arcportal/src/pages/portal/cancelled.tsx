import { useParams } from "wouter";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArcPortalLogo } from "@/components/brand/ArcPortalLogo";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PortalCancelled() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const tenantSlug = params.tenantSlug ?? "hvgtec-demo";
  const hotspotSlug = params.hotspotSlug ?? "arcportal-test";

  return (
    <div className="min-h-[100dvh] bg-[#E8F0FA] flex flex-col md:items-center md:justify-center">
      <div className="w-full max-w-[430px] bg-background min-h-[100dvh] md:min-h-0 md:rounded-3xl md:shadow-2xl md:overflow-hidden flex flex-col">

        <div style={{ background: "linear-gradient(135deg, #0A84FF 0%, #00D4FF 100%)" }} className="pt-10 pb-6 px-6 text-center">
          <ArcPortalLogo variant="light" size="sm" className="justify-center mb-4" />
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-6 pb-12 -mt-4">
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", damping: 14, stiffness: 260, delay: 0.1 }}
            className="w-20 h-20 rounded-full bg-white shadow-xl flex items-center justify-center mb-5"
          >
            <XCircle className="w-11 h-11 text-red-400" strokeWidth={2.5} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="text-center mb-8 space-y-2"
          >
            <h1 className="text-2xl font-black text-foreground">Payment not completed</h1>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">
              Your payment was cancelled or could not be processed. You have not been charged.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="w-full space-y-3"
          >
            <Button
              className="w-full h-14 rounded-2xl text-base font-black shadow-lg border-0"
              style={{ background: "linear-gradient(135deg, #0A84FF 0%, #00D4FF 100%)" }}
              onClick={() => setLocation(`/portal/${tenantSlug}/${hotspotSlug}`)}
            >
              Try again
            </Button>
            <p className="text-center text-[10px] text-muted-foreground/50 font-medium uppercase tracking-widest">
              Powered by ArcPortal
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
