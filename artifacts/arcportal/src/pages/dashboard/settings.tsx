import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetTenantBySlug,
  getGetTenantBySlugQueryKey,
  useGetTenantSettings,
  getGetTenantSettingsQueryKey,
  useUpdateTenantSettings,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, Wifi, Globe, Bell, CheckCircle2, AlertCircle } from "lucide-react";

const TENANT_ID = "t1";
const TENANT_SLUG = "hvgtec-demo";

export default function DashboardSettings() {
  const queryClient = useQueryClient();
  const { data: tenant, isLoading: tenantLoading } = useGetTenantBySlug(TENANT_SLUG, {
    query: { queryKey: getGetTenantBySlugQueryKey(TENANT_SLUG) },
  });

  const { data: settings, isLoading: settingsLoading } = useGetTenantSettings(TENANT_ID, {
    query: { queryKey: getGetTenantSettingsQueryKey(TENANT_ID) },
  });

  const { mutate: saveSettings, isPending: saving } = useUpdateTenantSettings();

  const [threshold, setThreshold] = useState<string>("");
  const [webhookUrl, setWebhookUrl] = useState<string>("");
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");

  useEffect(() => {
    if (settings) {
      setThreshold(String(settings.expiryAlertThresholdMinutes));
      setWebhookUrl(settings.expiryAlertWebhookUrl ?? "");
    }
  }, [settings]);

  function handleSaveAlerts() {
    const parsedThreshold = Number(threshold);
    if (!threshold || isNaN(parsedThreshold) || parsedThreshold <= 0) {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 3000);
      return;
    }

    saveSettings(
      {
        tenantId: TENANT_ID,
        data: {
          expiryAlertThresholdMinutes: parsedThreshold,
          expiryAlertWebhookUrl: webhookUrl.trim() || null,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetTenantSettingsQueryKey(TENANT_ID) });
          setSaveStatus("success");
          setTimeout(() => setSaveStatus("idle"), 3000);
        },
        onError: () => {
          setSaveStatus("error");
          setTimeout(() => setSaveStatus("idle"), 3000);
        },
      },
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your business account settings</p>
      </div>

      <div className="grid gap-6 max-w-2xl">
        {/* Business Info */}
        <Card className="rounded-2xl shadow-sm border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <Building2 className="w-4 h-4 text-primary" /> Business Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {tenantLoading ? (
              <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-10 bg-muted rounded-lg animate-pulse" />)}</div>
            ) : (
              <>
                <div>
                  <Label>Business Name</Label>
                  <Input data-testid="input-tenant-name" defaultValue={tenant?.name ?? ""} className="mt-1.5" readOnly />
                </div>
                <div>
                  <Label>Business Type</Label>
                  <Input data-testid="input-tenant-type" defaultValue={tenant?.businessType ?? ""} className="mt-1.5" placeholder="e.g. Cafe, Hotel, Office" readOnly />
                </div>
                <div>
                  <Label>Portal URL Slug</Label>
                  <div className="flex items-center mt-1.5 gap-2">
                    <span className="text-sm text-muted-foreground bg-muted px-3 py-2 rounded-l-lg border border-r-0 border-input whitespace-nowrap">/portal/</span>
                    <Input data-testid="input-tenant-slug" defaultValue={tenant?.slug ?? ""} className="rounded-l-none" readOnly />
                  </div>
                </div>
                <div>
                  <Label>Account Status</Label>
                  <div className="mt-1.5">
                    <Badge className="bg-green-50 text-green-700 border-green-200" variant="outline" data-testid="badge-tenant-status">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 inline-block" />
                      {tenant?.status ?? "ACTIVE"}
                    </Badge>
                  </div>
                </div>
                <div className="pt-2">
                  <Button disabled className="opacity-60">Save Changes (demo only)</Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Alert Settings */}
        <Card className="rounded-2xl shadow-sm border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <Bell className="w-4 h-4 text-primary" /> Session Expiry Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Configure when to alert for sessions that are about to expire and where to send webhook notifications.
            </p>

            {settingsLoading ? (
              <div className="space-y-3">{Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-10 bg-muted rounded-lg animate-pulse" />)}</div>
            ) : (
              <>
                <div>
                  <Label htmlFor="alert-threshold">Alert Threshold (minutes)</Label>
                  <p className="text-xs text-muted-foreground mb-1.5">
                    Sessions expiring within this many minutes will trigger an alert.
                  </p>
                  <Input
                    id="alert-threshold"
                    data-testid="input-alert-threshold"
                    type="number"
                    min={1}
                    max={60}
                    value={threshold}
                    onChange={(e) => setThreshold(e.target.value)}
                    placeholder="5"
                    className="max-w-xs"
                  />
                </div>

                <div>
                  <Label htmlFor="webhook-url">Webhook URL (optional)</Label>
                  <p className="text-xs text-muted-foreground mb-1.5">
                    A POST request with expiring session details will be sent to this URL.
                  </p>
                  <Input
                    id="webhook-url"
                    data-testid="input-webhook-url"
                    type="url"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    placeholder="https://your-system.example.com/webhook"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <Button
                    onClick={handleSaveAlerts}
                    disabled={saving}
                    data-testid="btn-save-alert-settings"
                  >
                    {saving ? "Saving…" : "Save Alert Settings"}
                  </Button>

                  {saveStatus === "success" && (
                    <span className="flex items-center gap-1.5 text-sm text-green-600" data-testid="alert-save-success">
                      <CheckCircle2 className="w-4 h-4" /> Saved successfully
                    </span>
                  )}
                  {saveStatus === "error" && (
                    <span className="flex items-center gap-1.5 text-sm text-destructive" data-testid="alert-save-error">
                      <AlertCircle className="w-4 h-4" /> Please enter a valid threshold (1–60 min)
                    </span>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Portal Preview */}
        <Card className="rounded-2xl shadow-sm border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <Wifi className="w-4 h-4 text-primary" /> Captive Portal
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">Your public captive portal URL for end users connecting to your WiFi.</p>
            <div className="bg-muted/50 rounded-xl px-4 py-3 font-mono text-sm text-foreground break-all border border-border/50" data-testid="text-portal-url">
              {window.location.origin}/portal/{tenant?.slug ?? TENANT_SLUG}/&lt;hotspot-slug&gt;
            </div>
            <Button variant="outline" size="sm" onClick={() => window.open(`/portal/${tenant?.slug ?? TENANT_SLUG}/arcportal-test`, "_blank")}>
              <Globe className="w-4 h-4 mr-2" /> Preview Portal
            </Button>
          </CardContent>
        </Card>

        {/* Integration */}
        <Card className="rounded-2xl shadow-sm border">
          <CardHeader>
            <CardTitle className="text-base font-bold">Hardware Integration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">ArcPortal is designed to integrate with popular WiFi hardware:</p>
            <div className="grid grid-cols-2 gap-2">
              {["UniFi Controller", "MikroTik RouterOS", "OpenWRT / NoDogSplash", "FreeRADIUS"].map((item) => (
                <div key={item} className="bg-muted/40 rounded-xl px-4 py-3 text-sm font-medium text-foreground border border-border/50">{item}</div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">Hardware integrations will be available in a future release. Contact support for early access.</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
