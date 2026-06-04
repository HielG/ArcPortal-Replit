import { db, tenantsTable, hotspotsTable, plansTable, sessionsTable, transactionsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function hoursFromNow(h: number): Date {
  const d = new Date();
  d.setHours(d.getHours() + h);
  return d;
}

async function seed() {
  console.log("Seeding database with demo data...");

  await db.execute(sql`TRUNCATE transactions, sessions, plans, hotspots, tenants RESTART IDENTITY CASCADE`);

  await db.insert(tenantsTable).values([
    { id: "t1", name: "HVGTEC Demo", slug: "hvgtec-demo", businessType: "Technology", logoUrl: null, primaryColor: "#0A84FF", status: "ACTIVE", createdAt: daysAgo(90), updatedAt: daysAgo(90) },
    { id: "t2", name: "Juan Cafe", slug: "juan-cafe", businessType: "Cafe", logoUrl: null, primaryColor: "#00B8A9", status: "ACTIVE", createdAt: daysAgo(60), updatedAt: daysAgo(60) },
    { id: "t3", name: "Hotel Surigao", slug: "hotel-surigao", businessType: "Hotel", logoUrl: null, primaryColor: "#0B1F3A", status: "ACTIVE", createdAt: daysAgo(45), updatedAt: daysAgo(45) },
  ]);
  console.log("✓ Tenants seeded");

  await db.insert(hotspotsTable).values([
    { id: "h1", tenantId: "t1", name: "ArcPortal Test AP", slug: "arcportal-test", location: "HVGTEC Office, Surigao City", status: "ONLINE", createdAt: daysAgo(80), updatedAt: daysAgo(80) },
    { id: "h2", tenantId: "t1", name: "Demo Lobby", slug: "demo-lobby", location: "HVGTEC Lobby", status: "ONLINE", createdAt: daysAgo(75), updatedAt: daysAgo(75) },
    { id: "h3", tenantId: "t1", name: "Conference Room", slug: "conference-room", location: "HVGTEC 2nd Floor", status: "OFFLINE", createdAt: daysAgo(70), updatedAt: daysAgo(70) },
    { id: "h4", tenantId: "t2", name: "Main Branch", slug: "main-branch", location: "Juan Cafe, Makati City", status: "ONLINE", createdAt: daysAgo(55), updatedAt: daysAgo(55) },
    { id: "h5", tenantId: "t2", name: "BGC Branch", slug: "bgc-branch", location: "Juan Cafe, Bonifacio Global City", status: "ONLINE", createdAt: daysAgo(50), updatedAt: daysAgo(50) },
    { id: "h6", tenantId: "t3", name: "Lobby WiFi", slug: "lobby-wifi", location: "Hotel Surigao, Lobby", status: "ONLINE", createdAt: daysAgo(40), updatedAt: daysAgo(40) },
    { id: "h7", tenantId: "t3", name: "Pool Area", slug: "pool-area", location: "Hotel Surigao, Pool Deck", status: "DEGRADED", createdAt: daysAgo(38), updatedAt: daysAgo(38) },
    { id: "h8", tenantId: "t3", name: "Restaurant", slug: "restaurant", location: "Hotel Surigao, Dining", status: "ONLINE", createdAt: daysAgo(35), updatedAt: daysAgo(35) },
  ]);
  console.log("✓ Hotspots seeded");

  await db.insert(plansTable).values([
    { id: "p1", tenantId: "t1", hotspotId: null, name: "Quick Browse", durationHours: 1, speedMbps: 10, price: 30, isActive: true, createdAt: daysAgo(70), updatedAt: daysAgo(70) },
    { id: "p2", tenantId: "t1", hotspotId: null, name: "Half Day", durationHours: 6, speedMbps: 20, price: 99, isActive: true, createdAt: daysAgo(70), updatedAt: daysAgo(70) },
    { id: "p3", tenantId: "t1", hotspotId: null, name: "Full Day", durationHours: 24, speedMbps: 30, price: 199, isActive: true, createdAt: daysAgo(70), updatedAt: daysAgo(70) },
    { id: "p4", tenantId: "t1", hotspotId: null, name: "Weekly", durationHours: 168, speedMbps: 50, price: 699, isActive: true, createdAt: daysAgo(70), updatedAt: daysAgo(70) },
    { id: "p5", tenantId: "t2", hotspotId: null, name: "Coffee Session", durationHours: 3, speedMbps: 10, price: 60, isActive: true, createdAt: daysAgo(50), updatedAt: daysAgo(50) },
    { id: "p6", tenantId: "t2", hotspotId: null, name: "Work Day", durationHours: 12, speedMbps: 20, price: 150, isActive: true, createdAt: daysAgo(50), updatedAt: daysAgo(50) },
    { id: "p7", tenantId: "t3", hotspotId: null, name: "Guest Day Pass", durationHours: 24, speedMbps: 20, price: 250, isActive: true, createdAt: daysAgo(35), updatedAt: daysAgo(35) },
    { id: "p8", tenantId: "t3", hotspotId: null, name: "Weekly Stay", durationHours: 168, speedMbps: 30, price: 999, isActive: true, createdAt: daysAgo(35), updatedAt: daysAgo(35) },
  ]);
  console.log("✓ Plans seeded");

  const now = new Date();
  await db.insert(sessionsTable).values([
    { id: "s1", tenantId: "t1", hotspotId: "h1", deviceMac: "AA:BB:CC:DD:EE:01", ipAddress: "192.168.1.101", speedMbps: 20, durationHours: 6, amount: 99, paymentMethod: "GCASH", startedAt: new Date(now.getTime() - 2 * 3600 * 1000), expiresAt: hoursFromNow(4), status: "ACTIVE", createdAt: new Date(now.getTime() - 2 * 3600 * 1000), updatedAt: new Date(now.getTime() - 2 * 3600 * 1000) },
    { id: "s2", tenantId: "t1", hotspotId: "h1", deviceMac: "AA:BB:CC:DD:EE:02", ipAddress: "192.168.1.102", speedMbps: 30, durationHours: 24, amount: 199, paymentMethod: "MAYA", startedAt: new Date(now.getTime() - 5 * 3600 * 1000), expiresAt: hoursFromNow(19), status: "ACTIVE", createdAt: new Date(now.getTime() - 5 * 3600 * 1000), updatedAt: new Date(now.getTime() - 5 * 3600 * 1000) },
    { id: "s3", tenantId: "t1", hotspotId: "h2", deviceMac: "AA:BB:CC:DD:EE:03", ipAddress: "192.168.1.103", speedMbps: 10, durationHours: 1, amount: 30, paymentMethod: "CARD", startedAt: new Date(now.getTime() - 30 * 60 * 1000), expiresAt: hoursFromNow(1), status: "ACTIVE", createdAt: new Date(now.getTime() - 30 * 60 * 1000), updatedAt: new Date(now.getTime() - 30 * 60 * 1000) },
    { id: "s4", tenantId: "t1", hotspotId: "h1", deviceMac: "AA:BB:CC:DD:EE:04", ipAddress: "192.168.1.104", speedMbps: 50, durationHours: 168, amount: 699, paymentMethod: "GCASH", startedAt: daysAgo(2), expiresAt: hoursFromNow(24 * 5), status: "ACTIVE", createdAt: daysAgo(2), updatedAt: daysAgo(2) },
    { id: "s5", tenantId: "t1", hotspotId: "h2", deviceMac: "AA:BB:CC:DD:EE:05", ipAddress: "192.168.1.105", speedMbps: 20, durationHours: 6, amount: 99, paymentMethod: "MAYA", startedAt: daysAgo(1), expiresAt: daysAgo(0), status: "EXPIRED", createdAt: daysAgo(1), updatedAt: daysAgo(1) },
  ]);
  console.log("✓ Sessions seeded");

  const amounts = [30, 60, 99, 150, 199, 250, 699];
  const methods = ["GCASH", "MAYA", "CARD"] as const;
  const txValues = [];

  for (let i = 0; i < 5; i++) {
    txValues.push({
      id: `tx-s${i + 1}`,
      tenantId: "t1",
      hotspotId: i < 2 || i === 3 ? "h1" : "h2",
      sessionId: `s${i + 1}`,
      amount: [99, 199, 30, 699, 99][i],
      currency: "PHP",
      paymentMethod: methods[i % 3],
      status: "SUCCESS" as const,
      reference: `ARC-SEED-${i + 1}`,
      createdAt: i === 4 ? daysAgo(1) : new Date(now.getTime() - (i + 1) * 2 * 3600 * 1000),
    });
  }

  for (let day = 29; day >= 1; day--) {
    const count = Math.floor(Math.random() * 8) + 2;
    for (let j = 0; j < count; j++) {
      const createdAt = daysAgo(day);
      createdAt.setHours(Math.floor(Math.random() * 14) + 8);
      txValues.push({
        id: `tx-hist-${day}-${j}`,
        tenantId: "t1",
        hotspotId: j % 2 === 0 ? "h1" : "h2",
        sessionId: null,
        amount: amounts[Math.floor(Math.random() * amounts.length)],
        currency: "PHP",
        paymentMethod: methods[Math.floor(Math.random() * methods.length)],
        status: "SUCCESS" as const,
        reference: `ARC-HIST-${day}-${j}`,
        createdAt,
      });
    }
  }

  await db.insert(transactionsTable).values(txValues);
  console.log("✓ Transactions seeded");

  console.log("Seeding complete.");
  process.exit(0);
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
