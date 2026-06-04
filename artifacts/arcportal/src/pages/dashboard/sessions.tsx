import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useListSessions,
  useExtendSession,
  useDisconnectSession,
  getListSessionsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Wifi, Zap, Clock, UserX } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TENANT_ID = "t1";

const METHOD_LABELS: Record<string, string> = {
  GCASH: "GCash",
  MAYA: "Maya",
  CARD: "Card",
  VOUCHER: "Voucher",
};

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "bg-green-50 text-green-700 border-green-200",
  EXPIRED: "bg-muted text-muted-foreground",
  DISCONNECTED: "bg-red-50 text-red-700 border-red-200",
};

function TimeRemaining({ expiresAt }: { expiresAt: string }) {
  const ms = new Date(expiresAt).getTime() - Date.now();
  if (ms <= 0) return <span className="text-red-500 text-sm font-medium">Expired</span>;
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return <span className="text-sm font-mono font-medium">{h}h {m}m</span>;
}

export default function DashboardSessions() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: sessions, isLoading } = useListSessions(TENANT_ID, { query: { queryKey: getListSessionsQueryKey(TENANT_ID) } });
  const extendSession = useExtendSession();
  const disconnectSession = useDisconnectSession();

  const [extendOpen, setExtendOpen] = useState(false);
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [additionalHours, setAdditionalHours] = useState(1);

  function handleExtend() {
    if (!selectedId) return;
    extendSession.mutate(
      { tenantId: TENANT_ID, sessionId: selectedId, data: { additionalHours } },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListSessionsQueryKey(TENANT_ID) });
          setExtendOpen(false);
          toast({ title: "Session extended" });
        },
      }
    );
  }

  function handleDisconnect() {
    if (!selectedId) return;
    disconnectSession.mutate(
      { tenantId: TENANT_ID, sessionId: selectedId },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListSessionsQueryKey(TENANT_ID) });
          setDisconnectOpen(false);
          toast({ title: "Session disconnected" });
        },
      }
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Sessions</h1>
        <p className="text-muted-foreground text-sm mt-1">View and manage live WiFi sessions</p>
      </div>

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="font-semibold">Device / IP</TableHead>
              <TableHead className="font-semibold">Hotspot</TableHead>
              <TableHead className="font-semibold">Speed</TableHead>
              <TableHead className="font-semibold">Time Remaining</TableHead>
              <TableHead className="font-semibold">Payment</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <TableCell key={j}><div className="h-4 bg-muted rounded animate-pulse" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : sessions?.map((s) => (
              <TableRow key={s.id} data-testid={`row-session-${s.id}`}>
                <TableCell className="text-sm">
                  <div className="font-mono text-xs text-muted-foreground">{s.deviceMac ?? "—"}</div>
                  <div className="text-xs text-muted-foreground">{s.ipAddress ?? "—"}</div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 font-medium text-sm">
                    <Wifi className="w-3.5 h-3.5 text-primary" />
                    {s.hotspotName}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1 text-sm">
                    <Zap className="w-3.5 h-3.5 text-yellow-500" />
                    {s.speedMbps} Mbps
                  </div>
                </TableCell>
                <TableCell><TimeRemaining expiresAt={s.expiresAt} /></TableCell>
                <TableCell className="text-sm font-medium">{METHOD_LABELS[s.paymentMethod] ?? s.paymentMethod}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={STATUS_STYLES[s.status] ?? ""}>
                    {s.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {s.status === "ACTIVE" && (
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline" size="sm"
                        data-testid={`button-extend-${s.id}`}
                        onClick={() => { setSelectedId(s.id); setExtendOpen(true); }}
                      >
                        <Clock className="w-3.5 h-3.5 mr-1" /> Extend
                      </Button>
                      <Button
                        variant="ghost" size="sm"
                        data-testid={`button-disconnect-${s.id}`}
                        onClick={() => { setSelectedId(s.id); setDisconnectOpen(true); }}
                        className="hover:text-destructive"
                      >
                        <UserX className="w-3.5 h-3.5 mr-1" /> Disconnect
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={extendOpen} onOpenChange={setExtendOpen}>
        <DialogContent className="rounded-2xl max-w-sm">
          <DialogHeader><DialogTitle>Extend Session</DialogTitle></DialogHeader>
          <div className="py-2">
            <Label>Additional Hours</Label>
            <Input
              data-testid="input-extend-hours"
              type="number" min={1} max={72}
              value={additionalHours}
              onChange={(e) => setAdditionalHours(Number(e.target.value))}
              className="mt-1.5"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExtendOpen(false)}>Cancel</Button>
            <Button data-testid="button-confirm-extend" onClick={handleExtend} disabled={extendSession.isPending}>
              Extend Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={disconnectOpen} onOpenChange={setDisconnectOpen}>
        <DialogContent className="rounded-2xl max-w-sm">
          <DialogHeader><DialogTitle>Disconnect Session?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground py-2">
            This will immediately terminate the user's internet access. This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDisconnectOpen(false)}>Cancel</Button>
            <Button
              data-testid="button-confirm-disconnect"
              variant="destructive"
              onClick={handleDisconnect}
              disabled={disconnectSession.isPending}
            >
              Disconnect
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
