import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useListSessions,
  useListHotspots,
  useExtendSession,
  useDisconnectSession,
  useGetExpiringSessions,
  getListSessionsQueryKey,
  type ListSessionsParams,
  type ListSessionsStatus,
  type ExpiringSoonSession,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Wifi, Zap, Clock, UserX, ChevronLeft, ChevronRight, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TENANT_ID = "t1";
const PAGE_SIZE = 20;

const METHOD_LABELS: Record<string, string> = {
  GCASH: "GCash",
  MAYA: "Maya",
  CARD: "Card",
  VOUCHER: "Voucher",
};

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "bg-green-50 text-green-700 border-green-200",
  EXPIRED: "bg-amber-50 text-amber-700 border-amber-200",
  DISCONNECTED: "bg-red-50 text-red-700 border-red-200",
};

function minutesUntil(expiresAt: string): number {
  return Math.floor((new Date(expiresAt).getTime() - Date.now()) / 60000);
}

function ExpiringSoonBanner({ tenantId }: { tenantId: string }) {
  const { data } = useGetExpiringSessions(tenantId, {
    query: { refetchInterval: 30_000 },
  });

  if (!data || data.count === 0) return null;

  const byHotspot = data.sessions.reduce<Record<string, ExpiringSoonSession[]>>((acc, s) => {
    (acc[s.hotspotName] ??= []).push(s);
    return acc;
  }, {});

  return (
    <div
      data-testid="expiring-soon-banner"
      className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 shadow-sm"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-amber-800">
            {data.count} session{data.count !== 1 ? "s" : ""} expiring within {data.thresholdMinutes} minute{data.thresholdMinutes !== 1 ? "s" : ""}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-x-6 gap-y-1">
            {Object.entries(byHotspot).map(([hotspot, sessions]) => (
              <div key={hotspot} className="flex items-center gap-1.5 text-xs text-amber-700">
                <Wifi className="h-3 w-3 flex-shrink-0" />
                <span className="font-medium">{hotspot}:</span>
                <span>
                  {sessions.map((s, i) => {
                    const mins = minutesUntil(s.expiresAt);
                    const label = s.deviceMac ?? s.ipAddress ?? s.id.slice(0, 8);
                    return (
                      <span key={s.id}>
                        {i > 0 ? ", " : ""}
                        {label} ({mins}m)
                      </span>
                    );
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TimeRemaining({ expiresAt }: { expiresAt: string }) {
  const ms = new Date(expiresAt).getTime() - Date.now();
  if (ms > 0) {
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return <span className="text-sm font-mono font-medium">{h}h {m}m</span>;
  }
  const elapsed = Math.abs(ms);
  const h = Math.floor(elapsed / 3600000);
  const m = Math.floor((elapsed % 3600000) / 60000);
  const ago = h > 0 ? `${h}h ${m}m ago` : `${m}m ago`;
  return <span className="text-sm text-amber-600 font-medium">Expired {ago}</span>;
}

export default function DashboardSessions() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [hotspotFilter, setHotspotFilter] = useState<string>("all");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");

  const { data: hotspots = [] } = useListHotspots(TENANT_ID);

  const params: ListSessionsParams = {
    page,
    limit: PAGE_SIZE,
    ...(statusFilter !== "all" ? { status: statusFilter as ListSessionsStatus } : {}),
    ...(hotspotFilter !== "all" ? { hotspotId: hotspotFilter } : {}),
    ...(fromDate ? { from: new Date(fromDate).toISOString() } : {}),
    ...(toDate ? { to: new Date(toDate + "T23:59:59").toISOString() } : {}),
  };

  const { data: result, isLoading } = useListSessions(TENANT_ID, params, {
    query: { queryKey: getListSessionsQueryKey(TENANT_ID, params) },
  });

  const sessions = result?.data ?? [];
  const total = result?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const extendSession = useExtendSession();
  const disconnectSession = useDisconnectSession();

  const [extendOpen, setExtendOpen] = useState(false);
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [additionalHours, setAdditionalHours] = useState(1);

  function resetPage() {
    setPage(1);
  }

  function handleStatusChange(value: string) {
    setStatusFilter(value);
    resetPage();
  }

  function handleHotspotChange(value: string) {
    setHotspotFilter(value);
    resetPage();
  }

  function handleFromChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFromDate(e.target.value);
    resetPage();
  }

  function handleToChange(e: React.ChangeEvent<HTMLInputElement>) {
    setToDate(e.target.value);
    resetPage();
  }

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
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Sessions</h1>
        <p className="text-muted-foreground text-sm mt-1">View and manage live WiFi sessions</p>
      </div>

      <ExpiringSoonBanner tenantId={TENANT_ID} />

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Label className="text-sm text-muted-foreground whitespace-nowrap">Status</Label>
          <Select value={statusFilter} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-40 h-8 text-sm" data-testid="filter-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="EXPIRED">Expired</SelectItem>
              <SelectItem value="DISCONNECTED">Disconnected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Label className="text-sm text-muted-foreground whitespace-nowrap">Hotspot</Label>
          <Select value={hotspotFilter} onValueChange={handleHotspotChange}>
            <SelectTrigger className="w-44 h-8 text-sm" data-testid="filter-hotspot">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All hotspots</SelectItem>
              {hotspots.map((h) => (
                <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Label className="text-sm text-muted-foreground whitespace-nowrap">From</Label>
          <Input
            type="date"
            value={fromDate}
            onChange={handleFromChange}
            data-testid="filter-from"
            className="h-8 text-sm w-36"
            max={toDate || undefined}
          />
        </div>

        <div className="flex items-center gap-2">
          <Label className="text-sm text-muted-foreground whitespace-nowrap">To</Label>
          <Input
            type="date"
            value={toDate}
            onChange={handleToChange}
            data-testid="filter-to"
            className="h-8 text-sm w-36"
            min={fromDate || undefined}
          />
        </div>

        <span className="ml-auto text-sm text-muted-foreground">
          {total} session{total !== 1 ? "s" : ""}
        </span>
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
            ) : sessions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-muted-foreground text-sm">
                  No sessions found
                </TableCell>
              </TableRow>
            ) : sessions.map((s) => (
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

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline" size="sm"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
              data-testid="pagination-prev"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline" size="sm"
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              data-testid="pagination-next"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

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
