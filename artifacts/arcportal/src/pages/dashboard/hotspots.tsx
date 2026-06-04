import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useListHotspots,
  useCreateHotspot,
  useUpdateHotspot,
  useDeleteHotspot,
  getListHotspotsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Copy, Pencil, Trash2, Wifi, Router, ChevronDown, ChevronUp, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TENANT_ID = "t1";

// Browser-redirect presets (CoovaChilli, MikroTik, OpenWrt).
// EdgeRouter is NOT listed — it has no native captive portal.
// For Ubiquiti gear, use the UniFi API option above.
const REDIRECT_PRESETS: { label: string; template: string }[] = [
  {
    label: "MikroTik Hotspot",
    template: "http://192.168.88.1/login?username=user&password=&dst={redirect}&mac={mac}",
  },
  {
    label: "OpenWrt / Nodogsplash",
    template: "http://192.168.1.1:2050/nodogsplash_auth/?tok=TOKEN&redir={redirect}",
  },
  {
    label: "CoovaChilli (HS_REDIR)",
    template: "http://192.168.182.1:3990/prelogin?res=notyet&uamip=192.168.182.1&uamport=3990&mac={mac}&ip={ip}&called=&ssid=&nasid=&url={redirect}",
  },
];

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ONLINE: "bg-green-50 text-green-700 border-green-200",
    OFFLINE: "bg-red-50 text-red-700 border-red-200",
    DEGRADED: "bg-yellow-50 text-yellow-700 border-yellow-200",
  };
  return (
    <Badge variant="outline" className={styles[status] ?? "bg-muted text-muted-foreground"}>
      {status === "ONLINE" && <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse inline-block" />}
      {status}
    </Badge>
  );
}

type RouterType = "NONE" | "UNIFI_API" | "BROWSER_REDIRECT";
type HotspotStatus = "ONLINE" | "OFFLINE" | "DEGRADED";
type HotspotForm = {
  name: string;
  slug: string;
  location: string;
  status: HotspotStatus;
  routerType: RouterType;
  // UniFi API
  unifiControllerUrl: string;
  unifiApiKey: string;       // blank = keep existing when editing
  unifiSiteId: string;
  // Browser redirect
  routerAuthUrlTemplate: string;
};

const defaultForm: HotspotForm = {
  name: "", slug: "", location: "", status: "ONLINE",
  routerType: "NONE",
  unifiControllerUrl: "", unifiApiKey: "", unifiSiteId: "default",
  routerAuthUrlTemplate: "",
};

type AnyHotspot = NonNullable<ReturnType<typeof useListHotspots>["data"]>[0] & {
  routerType?: string;
  hasUnifiApiKey?: boolean;
  unifiControllerUrl?: string | null;
  unifiSiteId?: string | null;
  routerAuthUrlTemplate?: string | null;
};

export default function DashboardHotspots() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: hotspots, isLoading } = useListHotspots(TENANT_ID, { query: { queryKey: getListHotspotsQueryKey(TENANT_ID) } });
  const createHotspot = useCreateHotspot();
  const updateHotspot = useUpdateHotspot();
  const deleteHotspot = useDeleteHotspot();

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<HotspotForm>(defaultForm);
  const [routerOpen, setRouterOpen] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  function openCreate() {
    setEditId(null); setForm(defaultForm); setRouterOpen(false); setShowApiKey(false); setOpen(true);
  }
  function openEdit(h: AnyHotspot) {
    setEditId(h.id);
    const rt = (h.routerType ?? "NONE") as RouterType;
    setForm({
      name: h.name, slug: h.slug, location: h.location, status: h.status,
      routerType: rt,
      unifiControllerUrl: h.unifiControllerUrl ?? "",
      unifiApiKey: "",  // never pre-populate; blank = keep existing
      unifiSiteId: h.unifiSiteId ?? "default",
      routerAuthUrlTemplate: h.routerAuthUrlTemplate ?? "",
    });
    setRouterOpen(rt !== "NONE");
    setShowApiKey(false);
    setOpen(true);
  }

  function handleSave() {
    const invalidate = () => qc.invalidateQueries({ queryKey: getListHotspotsQueryKey(TENANT_ID) });
    const payload = {
      name: form.name,
      location: form.location,
      status: form.status,
      routerType: form.routerType,
      routerAuthUrlTemplate: form.routerType === "BROWSER_REDIRECT" ? (form.routerAuthUrlTemplate || null) : null,
      unifiControllerUrl: form.routerType === "UNIFI_API" ? (form.unifiControllerUrl || null) : null,
      // Only send unifiApiKey if operator typed a new value; empty string keeps existing
      ...(form.routerType === "UNIFI_API" && form.unifiApiKey ? { unifiApiKey: form.unifiApiKey } : {}),
      unifiSiteId: form.routerType === "UNIFI_API" ? (form.unifiSiteId || "default") : null,
    };

    if (editId) {
      updateHotspot.mutate(
        { tenantId: TENANT_ID, hotspotId: editId, data: payload },
        { onSuccess: () => { invalidate(); setOpen(false); toast({ title: "Hotspot updated" }); } }
      );
    } else {
      createHotspot.mutate(
        { tenantId: TENANT_ID, data: { slug: form.slug, ...payload } },
        { onSuccess: () => { invalidate(); setOpen(false); toast({ title: "Hotspot created" }); } }
      );
    }
  }

  function handleDelete(id: string) {
    deleteHotspot.mutate(
      { tenantId: TENANT_ID, hotspotId: id },
      { onSuccess: () => { qc.invalidateQueries({ queryKey: getListHotspotsQueryKey(TENANT_ID) }); toast({ title: "Hotspot deleted" }); } }
    );
  }

  function routerBadge(h: AnyHotspot) {
    const rt = h.routerType ?? "NONE";
    if (rt === "UNIFI_API") return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs"><Router className="w-3 h-3 mr-1" />UniFi</Badge>;
    if (rt === "BROWSER_REDIRECT") return <Badge variant="outline" className="bg-violet-50 text-violet-700 border-violet-200 text-xs"><Router className="w-3 h-3 mr-1" />Redirect</Badge>;
    return <span className="text-xs text-muted-foreground/40">—</span>;
  }

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hotspots</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your WiFi access points and locations</p>
        </div>
        <Button data-testid="button-add-hotspot" onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" /> Add Hotspot
        </Button>
      </div>

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="font-semibold">Name</TableHead>
              <TableHead className="font-semibold">Location</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold text-center">Active Users</TableHead>
              <TableHead className="font-semibold text-right">Revenue Today</TableHead>
              <TableHead className="font-semibold">Portal Link</TableHead>
              <TableHead className="font-semibold text-center">Router</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 8 }).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted rounded animate-pulse" /></TableCell>)}
                </TableRow>
              ))
            ) : (hotspots as AnyHotspot[] | undefined)?.map((h) => (
              <TableRow key={h.id} data-testid={`row-hotspot-${h.id}`}>
                <TableCell className="font-semibold">
                  <div className="flex items-center gap-2"><Wifi className="w-4 h-4 text-primary" />{h.name}</div>
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">{h.location}</TableCell>
                <TableCell><StatusBadge status={h.status} /></TableCell>
                <TableCell className="text-center font-medium">{h.activeUsers}</TableCell>
                <TableCell className="text-right font-bold text-green-700">₱{h.revenueToday?.toLocaleString() ?? 0}</TableCell>
                <TableCell>
                  <button
                    data-testid={`button-copy-link-${h.id}`}
                    onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/portal/hvgtec-demo/${h.slug}`); toast({ title: "Link copied!" }); }}
                    className="flex items-center gap-1 text-xs text-primary hover:underline font-medium"
                  >
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                </TableCell>
                <TableCell className="text-center">{routerBadge(h)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" data-testid={`button-edit-${h.id}`} onClick={() => openEdit(h)}><Pencil className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" data-testid={`button-delete-${h.id}`} onClick={() => handleDelete(h.id)} className="hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editId ? "Edit Hotspot" : "Add Hotspot"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Name</Label>
              <Input data-testid="input-hotspot-name" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Main Branch AP" className="mt-1.5" />
            </div>
            {!editId && (
              <div>
                <Label>Slug</Label>
                <Input data-testid="input-hotspot-slug" value={form.slug} onChange={(e) => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="main-branch" className="mt-1.5" />
              </div>
            )}
            <div>
              <Label>Location</Label>
              <Input data-testid="input-hotspot-location" value={form.location} onChange={(e) => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Ground Floor, Main Lobby" className="mt-1.5" />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm(f => ({ ...f, status: v as HotspotStatus }))}>
                <SelectTrigger data-testid="select-hotspot-status" className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ONLINE">Online</SelectItem>
                  <SelectItem value="OFFLINE">Offline</SelectItem>
                  <SelectItem value="DEGRADED">Degraded</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* ── Router Integration ─────────────────────────────────────── */}
            <div className="border rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setRouterOpen(o => !o)}
                className="w-full flex items-center justify-between px-4 py-3 bg-muted/40 hover:bg-muted/60 transition-colors text-sm font-semibold"
              >
                <span className="flex items-center gap-2">
                  <Router className="w-4 h-4 text-blue-600" />
                  Router Integration
                  {form.routerType !== "NONE" && (
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-[10px] py-0">
                      {form.routerType === "UNIFI_API" ? "UniFi API" : "Browser Redirect"}
                    </Badge>
                  )}
                </span>
                {routerOpen ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
              </button>

              {routerOpen && (
                <div className="px-4 pb-4 pt-3 space-y-4 bg-background">
                  <div>
                    <Label className="text-xs">Integration type</Label>
                    <Select
                      value={form.routerType}
                      onValueChange={(v) => setForm(f => ({ ...f, routerType: v as RouterType }))}
                    >
                      <SelectTrigger className="mt-1.5 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NONE">None — show success page directly</SelectItem>
                        <SelectItem value="UNIFI_API">UniFi External Hotspot API (recommended)</SelectItem>
                        <SelectItem value="BROWSER_REDIRECT">Browser Redirect (MikroTik / OpenWrt / CoovaChilli)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* UniFi API fields */}
                  {form.routerType === "UNIFI_API" && (
                    <div className="space-y-3">
                      <p className="text-xs text-muted-foreground leading-relaxed bg-blue-50 text-blue-700 rounded-lg px-3 py-2">
                        After payment, ArcPortal calls your UniFi controller's REST API to authorize the guest — no browser redirect needed. Requires UniFi Network 9.1.105+ with External Hotspot enabled. The controller must be reachable from the internet (or use UniFi Cloud).
                      </p>
                      <div>
                        <Label className="text-xs">Controller URL</Label>
                        <Input
                          value={form.unifiControllerUrl}
                          onChange={(e) => setForm(f => ({ ...f, unifiControllerUrl: e.target.value }))}
                          placeholder="https://192.168.1.1:8443"
                          className="mt-1.5 text-xs font-mono"
                        />
                        <p className="text-[10px] text-muted-foreground mt-1">Your UniFi controller URL. Can be self-hosted or UniFi Cloud (https://unifi.ui.com).</p>
                      </div>
                      <div>
                        <Label className="text-xs">API Key</Label>
                        <div className="relative mt-1.5">
                          <Input
                            type={showApiKey ? "text" : "password"}
                            value={form.unifiApiKey}
                            onChange={(e) => setForm(f => ({ ...f, unifiApiKey: e.target.value }))}
                            placeholder={editId ? "Leave blank to keep existing key" : "Bearer token from UniFi Settings → API Keys"}
                            className="text-xs font-mono pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowApiKey(s => !s)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          >
                            {showApiKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1">UniFi Settings → Control Plane → API → Create API Key. Stored securely, never shown after saving.</p>
                      </div>
                      <div>
                        <Label className="text-xs">Site ID</Label>
                        <Input
                          value={form.unifiSiteId}
                          onChange={(e) => setForm(f => ({ ...f, unifiSiteId: e.target.value }))}
                          placeholder="default"
                          className="mt-1.5 text-xs font-mono"
                        />
                        <p className="text-[10px] text-muted-foreground mt-1">The site slug from your UniFi controller URL (usually "default").</p>
                      </div>
                      <div className="bg-muted/50 rounded-lg px-3 py-2 text-[11px] text-muted-foreground leading-relaxed">
                        <strong>Portal redirect format:</strong> Set your UniFi External Hotspot redirect URL to:<br />
                        <code className="text-[10px] bg-background rounded px-1 break-all">
                          {"https://[your-domain]/portal/[tenant]/[hotspot]?id={client.mac}&ap={ap.mac}&ssid={ssid}&url={redirect}"}
                        </code>
                      </div>
                    </div>
                  )}

                  {/* Browser Redirect fields */}
                  {form.routerType === "BROWSER_REDIRECT" && (
                    <div className="space-y-3">
                      <p className="text-xs text-muted-foreground leading-relaxed bg-violet-50 text-violet-700 rounded-lg px-3 py-2">
                        After payment, the guest's browser is redirected to your router's local authorization URL. Works without exposing your router to the internet — the browser is already on the same LAN.
                      </p>
                      <div>
                        <Label className="text-xs">Quick-fill preset</Label>
                        <Select onValueChange={(v) => setForm(f => ({ ...f, routerAuthUrlTemplate: v }))}>
                          <SelectTrigger className="mt-1.5 text-xs h-8"><SelectValue placeholder="Pick your router…" /></SelectTrigger>
                          <SelectContent>
                            {REDIRECT_PRESETS.map(p => (
                              <SelectItem key={p.label} value={p.template} className="text-xs">{p.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs">Authorization URL template</Label>
                        <Input
                          value={form.routerAuthUrlTemplate}
                          onChange={(e) => setForm(f => ({ ...f, routerAuthUrlTemplate: e.target.value }))}
                          placeholder="http://192.168.1.1/…"
                          className="mt-1.5 text-xs font-mono"
                        />
                        <p className="text-[10px] text-muted-foreground mt-1.5">
                          Placeholders: <code className="bg-muted px-1 rounded">{"{mac}"}</code> device MAC,{" "}
                          <code className="bg-muted px-1 rounded">{"{ip}"}</code> device IP,{" "}
                          <code className="bg-muted px-1 rounded">{"{redirect}"}</code> original URL.
                        </p>
                      </div>
                    </div>
                  )}

                  {form.routerType !== "NONE" && (
                    <button
                      type="button"
                      onClick={() => setForm(f => ({ ...f, routerType: "NONE", routerAuthUrlTemplate: "", unifiControllerUrl: "", unifiApiKey: "", unifiSiteId: "default" }))}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Remove router integration
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button data-testid="button-save-hotspot" onClick={handleSave} disabled={createHotspot.isPending || updateHotspot.isPending}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
