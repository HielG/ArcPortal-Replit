import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetRevenueChart,
  useGetTopHotspots,
  useListSessions,
  getGetRevenueChartQueryKey,
  getGetTopHotspotsQueryKey,
  getListSessionsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, BarChart, Bar,
} from "recharts";

const TENANT_ID = "t1";

const PIE_COLORS = { GCASH: "#0070FF", MAYA: "#00B8A9", CARD: "#6B46C1", VOUCHER: "#F59E0B" };

export default function DashboardAnalytics() {
  const { data: revenue, isLoading: revLoading } = useGetRevenueChart(TENANT_ID, {
    query: { queryKey: getGetRevenueChartQueryKey(TENANT_ID) },
  });
  const { data: topHotspots, isLoading: topLoading } = useGetTopHotspots(TENANT_ID, {
    query: { queryKey: getGetTopHotspotsQueryKey(TENANT_ID) },
  });
  const { data: sessionsResult } = useListSessions(TENANT_ID, { limit: 200 }, {
    query: { queryKey: getListSessionsQueryKey(TENANT_ID, { limit: 200 }) },
  });

  const pieData = sessionsResult?.data
    ? Object.entries(
        sessionsResult.data.reduce((acc, s) => {
          acc[s.paymentMethod] = (acc[s.paymentMethod] ?? 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      ).map(([name, value]) => ({ name: name === "GCASH" ? "GCash" : name === "MAYA" ? "Maya" : name === "CARD" ? "Card" : name, value, key: name }))
    : [];

  const lastRevenue = revenue?.slice(-7) ?? [];

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">Revenue trends and usage insights</p>
      </div>

      <div className="grid gap-6">
        {/* Revenue Chart */}
        <Card className="rounded-2xl shadow-sm border">
          <CardHeader>
            <CardTitle className="text-base font-bold">Revenue (Last 30 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            {revLoading ? (
              <div className="h-64 bg-muted rounded-xl animate-pulse" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={revenue ?? []}>
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0A84FF" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#0A84FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => d.slice(5)} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₱${(v / 1000).toFixed(1)}k`} />
                  <Tooltip formatter={(v) => [`₱${Number(v).toLocaleString()}`, "Revenue"]} labelFormatter={(l) => `Date: ${l}`} />
                  <Area type="monotone" dataKey="revenue" stroke="#0A84FF" strokeWidth={2.5} fill="url(#revenueGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Payment Methods Pie */}
          <Card className="rounded-2xl shadow-sm border">
            <CardHeader><CardTitle className="text-base font-bold">Sessions by Payment Method</CardTitle></CardHeader>
            <CardContent>
              {pieData.length === 0 ? (
                <div className="h-52 flex items-center justify-center text-muted-foreground text-sm">No data</div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={PIE_COLORS[entry.key as keyof typeof PIE_COLORS] ?? "#94a3b8"} />
                      ))}
                    </Pie>
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Top Hotspots Bar */}
          <Card className="rounded-2xl shadow-sm border">
            <CardHeader><CardTitle className="text-base font-bold">Top Hotspots by Revenue</CardTitle></CardHeader>
            <CardContent>
              {topLoading ? (
                <div className="h-52 bg-muted rounded-xl animate-pulse" />
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={topHotspots ?? []} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `₱${v}`} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
                    <Tooltip formatter={(v) => [`₱${Number(v).toLocaleString()}`, "Revenue"]} />
                    <Bar dataKey="revenueToday" fill="#00B8A9" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
