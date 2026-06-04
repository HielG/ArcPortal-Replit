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
import { Plus, Copy, Pencil, Trash2, Wifi } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TENANT_ID = "t1";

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

type HotspotStatus = "ONLINE" | "OFFLINE" | "DEGRADED";
type HotspotForm = { name: string; slug: string; location: string; status: HotspotStatus };
const defaultForm: HotspotForm = { name: "", slug: "", location: "", status: "ONLINE" };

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

  function openCreate() { setEditId(null); setForm(defaultForm); setOpen(true); }
  function openEdit(h: NonNullable<typeof hotspots>[0]) {
    setEditId(h.id);
    setForm({ name: h.name, slug: h.slug, location: h.location, status: h.status });
    setOpen(true);
  }

  function handleSave() {
    const invalidate = () => qc.invalidateQueries({ queryKey: getListHotspotsQueryKey(TENANT_ID) });
    if (editId) {
      updateHotspot.mutate(
        { tenantId: TENANT_ID, hotspotId: editId, data: { name: form.name, location: form.location, status: form.status } },
        { onSuccess: () => { invalidate(); setOpen(false); toast({ title: "Hotspot updated" }); } }
      );
    } else {
      createHotspot.mutate(
        { tenantId: TENANT_ID, data: { name: form.name, slug: form.slug, location: form.location, status: form.status } },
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
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <TableCell key={j}><div className="h-4 bg-muted rounded animate-pulse" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : hotspots?.map((h) => (
              <TableRow key={h.id} data-testid={`row-hotspot-${h.id}`}>
                <TableCell className="font-semibold">
                  <div className="flex items-center gap-2">
                    <Wifi className="w-4 h-4 text-primary" />
                    {h.name}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">{h.location}</TableCell>
                <TableCell><StatusBadge status={h.status} /></TableCell>
                <TableCell className="text-center font-medium">{h.activeUsers}</TableCell>
                <TableCell className="text-right font-bold text-green-700">₱{h.revenueToday?.toLocaleString() ?? 0}</TableCell>
                <TableCell>
                  <button
                    data-testid={`button-copy-link-${h.id}`}
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/portal/hvgtec-demo/${h.slug}`);
                      toast({ title: "Link copied!" });
                    }}
                    className="flex items-center gap-1 text-xs text-primary hover:underline font-medium"
                  >
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" data-testid={`button-edit-${h.id}`} onClick={() => openEdit(h)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" data-testid={`button-delete-${h.id}`} onClick={() => handleDelete(h.id)} className="hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-2xl">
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
