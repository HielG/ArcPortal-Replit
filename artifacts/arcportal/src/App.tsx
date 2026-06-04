import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Login from "@/pages/login";
import PortalIndex from "@/pages/portal/index";
import PortalSuccess from "@/pages/portal/success";
import PortalPaid from "@/pages/portal/paid";
import PortalCancelled from "@/pages/portal/cancelled";

import DashboardOverview from "@/pages/dashboard/overview";
import DashboardHotspots from "@/pages/dashboard/hotspots";
import DashboardPlans from "@/pages/dashboard/plans";
import DashboardSessions from "@/pages/dashboard/sessions";
import DashboardTransactions from "@/pages/dashboard/transactions";
import DashboardAnalytics from "@/pages/dashboard/analytics";
import DashboardSettings from "@/pages/dashboard/settings";

import AdminTenants from "@/pages/admin/tenants";
import { AdminLayout } from "@/components/layout/AdminLayout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function AdminPlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-slate-400 text-sm mt-1">{description}</p>
      </div>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-4">
          <div className="w-8 h-8 rounded-full bg-slate-700" />
        </div>
        <h3 className="text-lg font-semibold text-slate-200 mb-2">{title}</h3>
        <p className="text-slate-500 text-sm max-w-sm mx-auto">
          This feature is part of the platform administration suite and will be available in a future release.
          The data architecture is fully multi-tenant-ready.
        </p>
      </div>
    </AdminLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/">
        <Redirect to="/portal/hvgtec-demo/arcportal-test" />
      </Route>

      <Route path="/login" component={Login} />

      <Route path="/portal/:tenantSlug/:hotspotSlug/success" component={PortalSuccess} />
      <Route path="/portal/:tenantSlug/:hotspotSlug/paid" component={PortalPaid} />
      <Route path="/portal/:tenantSlug/:hotspotSlug/cancelled" component={PortalCancelled} />
      <Route path="/portal/:tenantSlug/:hotspotSlug" component={PortalIndex} />

      <Route path="/dashboard" component={DashboardOverview} />
      <Route path="/dashboard/hotspots" component={DashboardHotspots} />
      <Route path="/dashboard/plans" component={DashboardPlans} />
      <Route path="/dashboard/sessions" component={DashboardSessions} />
      <Route path="/dashboard/transactions" component={DashboardTransactions} />
      <Route path="/dashboard/analytics" component={DashboardAnalytics} />
      <Route path="/dashboard/settings" component={DashboardSettings} />

      <Route path="/admin/tenants/:tenantId">
        <AdminPlaceholder title="Tenant Detail" description="View and manage individual tenant account details" />
      </Route>
      <Route path="/admin/tenants" component={AdminTenants} />
      <Route path="/admin/billing">
        <AdminPlaceholder title="Platform Billing" description="Manage SaaS subscriptions and billing for all tenants" />
      </Route>
      <Route path="/admin/system">
        <AdminPlaceholder title="System Settings" description="Platform configuration, health monitoring, and system administration" />
      </Route>
      <Route path="/admin">
        <Redirect to="/admin/tenants" />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
