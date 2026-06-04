import { nanoid } from "./nanoid";

const now = new Date();

function daysAgo(n: number) {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  return d;
}

function hoursFromNow(h: number) {
  const d = new Date(now);
  d.setHours(d.getHours() + h);
  return d;
}

export const TENANTS = [
  {
    id: "t1",
    name: "HVGTEC Demo",
    slug: "hvgtec-demo",
    businessType: "Technology",
    logoUrl: null,
    primaryColor: "#0A84FF",
    status: "ACTIVE" as const,
    createdAt: daysAgo(90).toISOString(),
  },
  {
    id: "t2",
    name: "Juan Cafe",
    slug: "juan-cafe",
    businessType: "Cafe",
    logoUrl: null,
    primaryColor: "#00B8A9",
    status: "ACTIVE" as const,
    createdAt: daysAgo(60).toISOString(),
  },
  {
    id: "t3",
    name: "Hotel Surigao",
    slug: "hotel-surigao",
    businessType: "Hotel",
    logoUrl: null,
    primaryColor: "#0B1F3A",
    status: "ACTIVE" as const,
    createdAt: daysAgo(45).toISOString(),
  },
];

export const HOTSPOTS = [
  // HVGTEC Demo hotspots
  { id: "h1", tenantId: "t1", name: "ArcPortal Test AP", slug: "arcportal-test", location: "HVGTEC Office, Surigao City", status: "ONLINE" as const, createdAt: daysAgo(80).toISOString() },
  { id: "h2", tenantId: "t1", name: "Demo Lobby", slug: "demo-lobby", location: "HVGTEC Lobby", status: "ONLINE" as const, createdAt: daysAgo(75).toISOString() },
  { id: "h3", tenantId: "t1", name: "Conference Room", slug: "conference-room", location: "HVGTEC 2nd Floor", status: "OFFLINE" as const, createdAt: daysAgo(70).toISOString() },
  // Juan Cafe
  { id: "h4", tenantId: "t2", name: "Main Branch", slug: "main-branch", location: "Juan Cafe, Makati City", status: "ONLINE" as const, createdAt: daysAgo(55).toISOString() },
  { id: "h5", tenantId: "t2", name: "BGC Branch", slug: "bgc-branch", location: "Juan Cafe, Bonifacio Global City", status: "ONLINE" as const, createdAt: daysAgo(50).toISOString() },
  // Hotel Surigao
  { id: "h6", tenantId: "t3", name: "Lobby WiFi", slug: "lobby-wifi", location: "Hotel Surigao, Lobby", status: "ONLINE" as const, createdAt: daysAgo(40).toISOString() },
  { id: "h7", tenantId: "t3", name: "Pool Area", slug: "pool-area", location: "Hotel Surigao, Pool Deck", status: "DEGRADED" as const, createdAt: daysAgo(38).toISOString() },
  { id: "h8", tenantId: "t3", name: "Restaurant", slug: "restaurant", location: "Hotel Surigao, Dining", status: "ONLINE" as const, createdAt: daysAgo(35).toISOString() },
];

export const PLANS = [
  // HVGTEC Demo plans
  { id: "p1", tenantId: "t1", hotspotId: null, name: "Quick Browse", durationHours: 1, speedMbps: 10, price: 30, isActive: true, createdAt: daysAgo(70).toISOString() },
  { id: "p2", tenantId: "t1", hotspotId: null, name: "Half Day", durationHours: 6, speedMbps: 20, price: 99, isActive: true, createdAt: daysAgo(70).toISOString() },
  { id: "p3", tenantId: "t1", hotspotId: null, name: "Full Day", durationHours: 24, speedMbps: 30, price: 199, isActive: true, createdAt: daysAgo(70).toISOString() },
  { id: "p4", tenantId: "t1", hotspotId: null, name: "Weekly", durationHours: 168, speedMbps: 50, price: 699, isActive: true, createdAt: daysAgo(70).toISOString() },
  // Juan Cafe plans
  { id: "p5", tenantId: "t2", hotspotId: null, name: "Coffee Session", durationHours: 3, speedMbps: 10, price: 60, isActive: true, createdAt: daysAgo(50).toISOString() },
  { id: "p6", tenantId: "t2", hotspotId: null, name: "Work Day", durationHours: 12, speedMbps: 20, price: 150, isActive: true, createdAt: daysAgo(50).toISOString() },
  // Hotel Surigao plans
  { id: "p7", tenantId: "t3", hotspotId: null, name: "Guest Day Pass", durationHours: 24, speedMbps: 20, price: 250, isActive: true, createdAt: daysAgo(35).toISOString() },
  { id: "p8", tenantId: "t3", hotspotId: null, name: "Weekly Stay", durationHours: 168, speedMbps: 30, price: 999, isActive: true, createdAt: daysAgo(35).toISOString() },
];

const PAYMENT_METHODS = ["GCASH", "MAYA", "CARD"] as const;

function randomPaymentMethod() {
  return PAYMENT_METHODS[Math.floor(Math.random() * PAYMENT_METHODS.length)];
}

function randomAmount() {
  return [30, 60, 99, 150, 199, 250, 699][Math.floor(Math.random() * 7)];
}

// Generate realistic sessions for t1
export const SESSIONS = [
  { id: "s1", tenantId: "t1", hotspotId: "h1", hotspotName: "ArcPortal Test AP", deviceMac: "AA:BB:CC:DD:EE:01", ipAddress: "192.168.1.101", speedMbps: 20, durationHours: 6, amount: 99, paymentMethod: "GCASH" as const, startedAt: new Date(now.getTime() - 2 * 3600 * 1000).toISOString(), expiresAt: hoursFromNow(4).toISOString(), status: "ACTIVE" as const, createdAt: new Date(now.getTime() - 2 * 3600 * 1000).toISOString() },
  { id: "s2", tenantId: "t1", hotspotId: "h1", hotspotName: "ArcPortal Test AP", deviceMac: "AA:BB:CC:DD:EE:02", ipAddress: "192.168.1.102", speedMbps: 30, durationHours: 24, amount: 199, paymentMethod: "MAYA" as const, startedAt: new Date(now.getTime() - 5 * 3600 * 1000).toISOString(), expiresAt: hoursFromNow(19).toISOString(), status: "ACTIVE" as const, createdAt: new Date(now.getTime() - 5 * 3600 * 1000).toISOString() },
  { id: "s3", tenantId: "t1", hotspotId: "h2", hotspotName: "Demo Lobby", deviceMac: "AA:BB:CC:DD:EE:03", ipAddress: "192.168.1.103", speedMbps: 10, durationHours: 1, amount: 30, paymentMethod: "CARD" as const, startedAt: new Date(now.getTime() - 30 * 60 * 1000).toISOString(), expiresAt: hoursFromNow(1).toISOString(), status: "ACTIVE" as const, createdAt: new Date(now.getTime() - 30 * 60 * 1000).toISOString() },
  { id: "s4", tenantId: "t1", hotspotId: "h1", hotspotName: "ArcPortal Test AP", deviceMac: "AA:BB:CC:DD:EE:04", ipAddress: "192.168.1.104", speedMbps: 50, durationHours: 168, amount: 699, paymentMethod: "GCASH" as const, startedAt: daysAgo(2).toISOString(), expiresAt: hoursFromNow(24 * 5).toISOString(), status: "ACTIVE" as const, createdAt: daysAgo(2).toISOString() },
  { id: "s5", tenantId: "t1", hotspotId: "h2", hotspotName: "Demo Lobby", deviceMac: "AA:BB:CC:DD:EE:05", ipAddress: "192.168.1.105", speedMbps: 20, durationHours: 6, amount: 99, paymentMethod: "MAYA" as const, startedAt: daysAgo(1).toISOString(), expiresAt: daysAgo(0).toISOString(), status: "EXPIRED" as const, createdAt: daysAgo(1).toISOString() },
];

// Generate revenue data for last 30 days for t1
export function generateRevenueChart(tenantId: string) {
  const data = [];
  const baseRevenue = tenantId === "t1" ? 3000 : tenantId === "t2" ? 5000 : 8000;
  for (let i = 29; i >= 0; i--) {
    const d = daysAgo(i);
    const dayStr = d.toISOString().split("T")[0];
    const variance = Math.random() * 0.6 + 0.7;
    const revenue = Math.round(baseRevenue * variance);
    const transactions = Math.round(revenue / 150);
    data.push({ date: dayStr, revenue, transactions });
  }
  return data;
}

export function getDashboardOverview(tenantId: string) {
  if (tenantId === "t1") {
    return { revenueToday: 8450, revenueThisMonth: 187200, activeUsers: 126, hotspotsOnline: 2, hotspotsTotal: 3, transactionsToday: 234 };
  }
  if (tenantId === "t2") {
    return { revenueToday: 12300, revenueThisMonth: 342000, activeUsers: 89, hotspotsOnline: 2, hotspotsTotal: 2, transactionsToday: 165 };
  }
  return { revenueToday: 18900, revenueThisMonth: 520000, activeUsers: 210, hotspotsOnline: 2, hotspotsTotal: 3, transactionsToday: 312 };
}

export function getTopHotspots(tenantId: string) {
  return HOTSPOTS.filter(h => h.tenantId === tenantId).map((h, i) => ({
    id: h.id,
    name: h.name,
    location: h.location,
    activeUsers: [38, 22, 11, 45, 29, 67, 15, 48][i] ?? 10,
    revenueToday: [3200, 1800, 0, 4500, 2800, 7200, 1200, 4900][i] ?? 500,
    status: h.status,
  }));
}

// Build transactions from sessions for a tenant
export function getTransactions(tenantId: string) {
  const sessions = SESSIONS.filter(s => s.tenantId === tenantId);
  return sessions.map((s, i) => ({
    id: `tx-${s.id}`,
    tenantId: s.tenantId,
    hotspotId: s.hotspotId,
    hotspotName: s.hotspotName,
    sessionId: s.id,
    amount: s.amount,
    currency: "PHP",
    paymentMethod: s.paymentMethod,
    status: s.status === "ACTIVE" ? "SUCCESS" as const : "SUCCESS" as const,
    reference: `ARC-${Date.now().toString(36).toUpperCase()}-${i}`,
    createdAt: s.createdAt,
  }));
}
