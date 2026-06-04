import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useListPlans,
  useCreatePlan,
  useUpdatePlan,
  useDeletePlan,
  getListPlansQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TENANT_ID = "t1";

const DURATION_STEPS = [1, 3, 6, 12, 24, 72, 168, 360, 720];
const DURATION_LABELS = ["1 Hour", "3 Hours", "6 Hours", "12 Hours", "1 Day", "3 Days", "7 Days", "15 Days", "30 Days"];
const SPEED_STEPS = [2, 5, 10, 20, 30, 50, 75, 100];

function calcPrice(durationHours: number, speedMbps: number) {
  const base = 12;
  const sm = Math.max(speedMbps / 10, 0.5);
  let dd = 1;
  if (durationHours >= 720) dd = 0.55;
  else if (durationHours >= 168) dd = 0.65;
  else if (durationHours >= 24) dd = 0.75;
  else if (durationHours >= 6) dd = 0.9;
  return Math.max(10, Math.round(durationHours * base * sm * dd));
}

function friendlyDuration(hours: number) {
  const idx = DURATION_STEPS.indexOf(hours);
  if (idx !== -1) return DURATION_LABELS[idx];
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

type PlanForm = { name: string; durationHours: number; speedMbps: number; price: number; isActive: boolean };
const defaultForm: PlanForm = { name: "", durationHours: 6, speedMbps: 10, price: 99, isActive: true };

export default function DashboardPlans() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: plans, isLoading } = useListPlans(TENANT_ID, { query: { queryKey: getListPlansQueryKey(TENANT_ID) } });
  const createPlan = useCreatePlan();
  const updatePlan = useUpdatePlan();
  const deletePlan = useDeletePlan();

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<PlanForm>(defaultForm);

  function openCreate() { setEditId(null); setForm(defaultForm); setOpen(true); }
  function openEdit(p: NonNullable<typeof plans>[0]) {
    setEditId(p.id);
    setForm({ name: p.name, durationHours: p.durationHours, speedMbps: p.speedMbps, price: p.price, isActive: p.isActive });
    setOpen(true);
  }

  function reCalc(f: PlanForm): PlanForm {
    return { ...f, price: calcPrice(f.durationHours, f.speedMbps) };
  }

  function handleSave() {
    const inv = () => qc.invalidateQueries({ queryKey: getListPlansQueryKey(TENANT_ID) });
    if (editId) {
      updatePlan.mutate(
        { tenantId: TENANT_ID, planId: editId, data: form },
        { onSuccess: () => { inv(); setOpen(false); toast({ title: "Plan updated" }); } }
      );
    } else {
      createPlan.mutate(
        { tenantId: TENANT_ID, data: form },
        { onSuccess: () => { inv(); setOpen(false); toast({ title: "Plan created" }); } }
      );
    }
  }

  function handleDelete(id: string) {
    deletePlan.mutate(
      { tenantId: TENANT_ID, planId: id },
      { onSuccess: () => { qc.invalidateQueries({ queryKey: getListPlansQueryKey(TENANT_ID) }); toast({ title: "Plan deleted" }); } }
    );
  }

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Plans</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your WiFi pricing plans</p>
        </div>
        <Button data-testid="button-create-plan" onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" /> Create Plan
        </Button>
      </div>

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="font-semibold">Plan Name</TableHead>
              <TableHead className="font-semibold">Duration</TableHead>
              <TableHead className="font-semibold">Speed</TableHead>
              <TableHead className="font-semibold text-right">Price</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 6 }).map((_, j) => <TableCell key={j}><div className="h-4 bg-muted rounded animate-pulse" /></TableCell>)}
                </TableRow>
              ))
            ) : plans?.map((p) => (
              <TableRow key={p.id} data-testid={`row-plan-${p.id}`}>
                <TableCell className="font-semibold">{p.name}</TableCell>
                <TableCell>{friendlyDuration(p.durationHours)}</TableCell>
                <TableCell>{p.speedMbps} Mbps</TableCell>
                <TableCell className="text-right font-bold text-green-700">₱{p.price.toLocaleString()}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={p.isActive ? "bg-green-50 text-green-700 border-green-200" : "bg-muted text-muted-foreground"}>
                    {p.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" data-testid={`button-edit-plan-${p.id}`} onClick={() => openEdit(p)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" data-testid={`button-delete-plan-${p.id}`} onClick={() => handleDelete(p.id)} className="hover:text-destructive">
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
          <DialogHeader><DialogTitle>{editId ? "Edit Plan" : "Create Plan"}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label>Plan Name</Label>
              <Input data-testid="input-plan-name" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Full Day Unlimited" className="mt-1.5" />
            </div>
            <div>
              <Label>Duration</Label>
              <select
                data-testid="select-plan-duration"
                value={form.durationHours}
                onChange={(e) => setForm(f => reCalc({ ...f, durationHours: Number(e.target.value) }))}
                className="w-full mt-1.5 border border-input rounded-lg px-3 py-2 text-sm bg-background"
              >
                {DURATION_STEPS.map((h, i) => <option key={h} value={h}>{DURATION_LABELS[i]}</option>)}
              </select>
            </div>
            <div>
              <Label>Speed</Label>
              <select
                data-testid="select-plan-speed"
                value={form.speedMbps}
                onChange={(e) => setForm(f => reCalc({ ...f, speedMbps: Number(e.target.value) }))}
                className="w-full mt-1.5 border border-input rounded-lg px-3 py-2 text-sm bg-background"
              >
                {SPEED_STEPS.map(s => <option key={s} value={s}>{s} Mbps</option>)}
              </select>
            </div>
            <div>
              <Label>Price (₱)</Label>
              <Input data-testid="input-plan-price" type="number" value={form.price} onChange={(e) => setForm(f => ({ ...f, price: Number(e.target.value) }))} className="mt-1.5" />
            </div>
            <div className="flex items-center gap-3">
              <Switch data-testid="switch-plan-active" checked={form.isActive} onCheckedChange={(v) => setForm(f => ({ ...f, isActive: v }))} />
              <Label>Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button data-testid="button-save-plan" onClick={handleSave} disabled={createPlan.isPending || updatePlan.isPending}>Save Plan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
