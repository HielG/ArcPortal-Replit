# ArcPortal MVP — Replit Build Handoff Prompt

You are a senior full-stack product engineer, SaaS architect, UI/UX specialist, and captive portal systems designer.

Your task is to build **ArcPortal** — a modern, premium, multi-tenant WiFi hotspot and captive portal platform designed specifically for the Philippine market.

ArcPortal allows end users to buy temporary internet access through a beautiful captive portal, while business owners manage hotspots, internet packages, sessions, payments, vouchers, and revenue from a clean owner dashboard.

This MVP must feel premium, trustworthy, mobile-first, and ready to become a real business product for cafes, hotels, offices, co-working spaces, malls, resorts, schools, transport terminals, public venues, and local WiFi operators.

---

## 1. Product Vision

ArcPortal is a modern captive portal and WiFi monetization platform.

End users should be able to:

1. Connect to a WiFi network.
2. Open the captive portal automatically.
3. Choose internet duration.
4. Choose internet speed.
5. See the price update live.
6. Pay using GCash, Maya, or Card.
7. Receive instant confirmation.
8. View remaining session time.
9. Continue browsing.

Business owners should be able to:

1. Log in to a dashboard.
2. View revenue, active users, and hotspot status.
3. Manage multiple hotspots or branches.
4. Create pricing plans.
5. View active sessions.
6. Extend or disconnect users.
7. Review transactions.
8. Review simple analytics.

Platform admins should eventually be able to:

1. Manage all tenant businesses.
2. Monitor system-wide revenue and usage.
3. Suspend or activate tenants.
4. View platform health.
5. Manage billing and SaaS subscriptions.

---

## 2. Visual Direction — Non-Negotiable

Use the attached images as the single source of truth.

### Logo

Use the provided ArcPortal logo treatment:

- Blue-to-cyan arc swoosh on the left.
- “Arc” in vibrant blue.
- “Portal” or “cPortal” in deep navy.
- Clean, premium, modern wordmark.
- Use the logo consistently on the captive portal, dashboard, auth pages, and loading states.

### Captive Portal UI

Recreate the attached mobile captive portal screenshot with high fidelity:

- Cyan-to-blue gradient header.
- Large friendly text:
  - “Welcome!”
  - “Get Online Now”
- Three rounded summary cards:
  - Time duration
  - Price
  - Speed
- Center price card should be highlighted.
- Sliders for:
  - Time Duration
  - Internet Speed
- Prominent teal/blue “Connect Now” button.
- Minimalist layout.
- Generous whitespace.
- Rounded corners.
- Soft shadows.
- Premium mobile app feel.

### Design System

Use:

- Primary gradient: `#0A84FF → #00D4FF`
- Deep navy: `#0B1F3A`
- Teal accent: `#00B8A9`
- Background: soft blue-white / very light gray
- Cards: white with soft shadows
- Border radius: `xl` to `2xl`
- Font: Inter, Satoshi, or similar modern sans-serif
- Animations: Framer Motion
- UI components: shadcn/ui + Radix primitives

The UI must feel like a real payments product: clean, polished, safe, and easy to trust.

---

## 3. Build Rules

Do not create a generic dashboard template.

Do not ignore the attached design.

Do not start with backend-heavy work before the captive portal is polished.

Do not overcomplicate the MVP.

Do not create fake unfinished pages with no useful functionality.

Do not build it as a single-tenant system.

Do not hard-code one business as the only owner.

Prioritize:

1. Beautiful captive portal.
2. Working simulated payment flow.
3. Session success screen with countdown.
4. Multi-tenant-ready data structure.
5. Basic owner dashboard.
6. Database schema.
7. Clear README.
8. Clean, maintainable project structure.

---

# 4. Software Solution Framework

Follow this framework internally and reflect it in the README.

---

## DEFINE

### Root Problem

Many small businesses in the Philippines want to monetize WiFi access, but existing captive portal systems are often too technical, ugly, rigid, expensive, difficult to manage, or poorly integrated with local payment behavior.

ArcPortal solves this by providing:

- A beautiful self-service WiFi purchase experience for end users.
- A simple owner dashboard for managing hotspots, pricing, vouchers, and sessions.
- A multi-tenant SaaS foundation so many businesses can use one shared ArcPortal platform.
- A future-ready architecture for UniFi, OpenWRT, MikroTik, RADIUS, GCash, Maya, and card payment integrations.

### Success Metrics

The MVP is successful if:

- A user can choose time and speed from the captive portal.
- Price updates instantly.
- User can simulate payment through GCash, Maya, or Card.
- User receives a session success screen with countdown.
- Owner can view dashboard metrics.
- Owner can manage hotspots and pricing plans.
- Sessions and transactions are associated with the correct tenant.
- The app is designed as a multi-tenant SaaS from the beginning.
- Data models are ready for real backend integration.
- Code is clean and maintainable.
- README explains real hardware integration paths.

---

## CONCEPTUALIZE

### End-User Journey

1. User connects to WiFi.
2. Captive portal opens.
3. User sees ArcPortal welcome screen.
4. User adjusts time duration slider.
5. User adjusts speed slider.
6. Price updates live.
7. User optionally enters voucher code.
8. User taps “Connect Now.”
9. Payment modal opens.
10. User selects GCash, Maya, or Card.
11. Payment is simulated.
12. Success screen appears.
13. Countdown timer starts.
14. User taps “Browse the Internet.”

### Tenant Owner Journey

1. Owner logs in.
2. Owner views overview dashboard.
3. Owner checks revenue today, active users, and hotspots online.
4. Owner creates or edits pricing plans.
5. Owner adds hotspot locations or branches.
6. Owner generates QR/link for captive portal.
7. Owner views live sessions.
8. Owner can extend or disconnect a session.
9. Owner views analytics.
10. Owner sees only their own tenant data.

### Platform Admin Journey

1. Platform admin logs in.
2. Platform admin views all tenants.
3. Platform admin checks tenant status.
4. Platform admin can suspend or activate tenants.
5. Platform admin can monitor platform-wide revenue, system usage, and tenant health.

For MVP, platform admin pages may be placeholders, but the architecture must support them.

---

## SPECIFY

### Functional Requirements

#### Captive Portal

Must include:

- ArcPortal logo.
- Welcome hero section.
- Tenant and hotspot context.
- Duration slider:
  - Minimum: 1 hour
  - Maximum: 30 days
- Speed slider:
  - Minimum: 2 Mbps
  - Maximum: 100 Mbps
- Real-time price calculation.
- Three summary cards:
  - Duration
  - Price
  - Speed
- Voucher/promo code input.
- Payment modal or bottom sheet.
- Payment methods:
  - GCash
  - Maya
  - Credit / Debit Card
- Simulated payment loading.
- Simulated payment success/failure.
- Success screen with:
  - Purchased plan summary
  - Countdown timer
  - Session ID
  - “Browse the Internet” button

#### Owner Dashboard

Must include:

- Sidebar navigation.
- Overview page.
- Metrics cards:
  - Revenue today
  - Active users
  - Hotspots online
  - Transactions today
- Hotspot management page.
- Plan builder page.
- Live sessions page.
- Analytics page.
- Settings page.

#### Platform Admin

For MVP, create basic placeholder-ready routes for:

- Platform overview
- Tenant management
- Tenant detail
- Platform billing
- System settings

These do not need full functionality in the MVP, but the app structure must support them.

#### Backend/Data

Must include database-ready models for:

- Tenant
- User
- Hotspot
- Plan
- Session
- Transaction
- Voucher

Use mock data first if needed, but structure the app so Supabase/PostgreSQL can be connected cleanly.

---

## Non-Functional Requirements

The app must be:

- Multi-tenant-ready from day one.
- Mobile-first for captive portal.
- Desktop-friendly for dashboard.
- Responsive.
- Fast.
- Cleanly organized.
- Type-safe.
- Visually polished.
- Easy to deploy on Replit.
- Easy to migrate to production.
- Prepared for future integration with UniFi, OpenWRT, MikroTik, RADIUS, and payment APIs.
- Designed with data isolation in mind.
- Designed for secure role-based access later.

---

# 5. Multi-Tenant SaaS Requirement — Mandatory

ArcPortal must be designed as a **multi-tenant SaaS platform** from the beginning.

This means one ArcPortal system should support many separate businesses, such as cafes, hotels, resorts, offices, malls, schools, terminals, co-working spaces, and public WiFi operators.

Each business tenant must have isolated data.

## Tenant Structure

Use this hierarchy:

```txt
Platform Admin
  └── Tenant / Business Account
        ├── Owners / Staff Users
        ├── Hotspots / Locations
        ├── Plans
        ├── Sessions
        ├── Transactions
        ├── Vouchers
        └── Settings
```

## Required Tenant Rules

Every important table must include a `tenantId` or equivalent business/account ID.

Tenant data must be isolated so that:

- One business cannot see another business’s hotspots.
- One business cannot see another business’s revenue.
- One business cannot manage another business’s sessions.
- One business cannot use another business’s vouchers.
- One business cannot see another business’s transactions.
- Staff users can only access the tenant they belong to.
- Future platform admins can view and manage all tenants.

## User Roles

Support role-ready architecture:

```txt
PLATFORM_ADMIN
TENANT_OWNER
TENANT_ADMIN
TENANT_STAFF
TENANT_VIEWER
```

For MVP, full permissions do not need to be completed, but the database and code structure must be ready for these roles.

## Dashboard Behavior

When an owner logs in, they should only see data for their tenant/business.

Example:

```txt
Cafe A owner logs in:
- Sees only Cafe A hotspots
- Sees only Cafe A sessions
- Sees only Cafe A revenue

Hotel B owner logs in:
- Sees only Hotel B hotspots
- Sees only Hotel B sessions
- Sees only Hotel B revenue
```

## Captive Portal Behavior

Each hotspot belongs to one tenant.

The captive portal route should identify both tenant and hotspot context.

Recommended route:

```txt
/portal/[tenantSlug]/[hotspotSlug]
```

Example:

```txt
/portal/juan-cafe/main-branch
/portal/hotel-surigao/lobby-wifi
/portal/hvgtec-demo/arcportal-test
```

This makes ArcPortal ready for many businesses using one platform.

---

# 6. Technical Stack

Use this stack unless there is a strong reason to simplify for Replit:

- Next.js 14+ App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Radix UI
- Framer Motion
- Supabase
- Prisma optional but recommended
- Recharts for analytics
- Lucide React icons

For the MVP, simulated payments are acceptable. Real payment gateway integration will come later.

---

# 7. Required Routes

Create these routes:

```txt
/
  Redirect or landing page

/login
  Owner login page

/portal/[tenantSlug]/[hotspotSlug]
  Public captive portal purchase screen

/portal/[tenantSlug]/[hotspotSlug]/success
  Session success screen with countdown

/dashboard
  Tenant owner dashboard overview

/dashboard/hotspots
  Manage hotspot locations

/dashboard/plans
  Create/edit/delete pricing plans

/dashboard/sessions
  View live sessions

/dashboard/analytics
  Revenue and usage analytics

/dashboard/settings
  Tenant/business settings

/admin
  Platform admin overview placeholder

/admin/tenants
  Platform tenant management placeholder

/admin/tenants/[tenantId]
  Tenant detail placeholder

/admin/billing
  Platform SaaS billing placeholder

/admin/system
  Platform system settings placeholder
```

---

# 8. Recommended Project Structure

Create this structure:

```txt
arcportal/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── login/
│   │   └── page.tsx
│   ├── portal/
│   │   └── [tenantSlug]/
│   │       └── [hotspotSlug]/
│   │           ├── page.tsx
│   │           └── success/
│   │               └── page.tsx
│   ├── dashboard/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── hotspots/
│   │   │   └── page.tsx
│   │   ├── plans/
│   │   │   └── page.tsx
│   │   ├── sessions/
│   │   │   └── page.tsx
│   │   ├── analytics/
│   │   │   └── page.tsx
│   │   └── settings/
│   │       └── page.tsx
│   └── admin/
│       ├── layout.tsx
│       ├── page.tsx
│       ├── tenants/
│       │   ├── page.tsx
│       │   └── [tenantId]/
│       │       └── page.tsx
│       ├── billing/
│       │   └── page.tsx
│       └── system/
│           └── page.tsx
│
├── components/
│   ├── brand/
│   │   └── ArcPortalLogo.tsx
│   ├── portal/
│   │   ├── CaptivePortal.tsx
│   │   ├── PricingSummaryCards.tsx
│   │   ├── PackageSlider.tsx
│   │   ├── PaymentSheet.tsx
│   │   ├── VoucherInput.tsx
│   │   └── SuccessSession.tsx
│   ├── dashboard/
│   │   ├── DashboardSidebar.tsx
│   │   ├── MetricCard.tsx
│   │   ├── RevenueChart.tsx
│   │   ├── HotspotTable.tsx
│   │   ├── PlansTable.tsx
│   │   └── SessionsTable.tsx
│   ├── admin/
│   │   ├── AdminSidebar.tsx
│   │   ├── TenantTable.tsx
│   │   └── PlatformMetricCard.tsx
│   └── ui/
│       └── shadcn components
│
├── lib/
│   ├── pricing.ts
│   ├── mock-data.ts
│   ├── tenant.ts
│   ├── utils.ts
│   ├── session.ts
│   └── supabase.ts
│
├── prisma/
│   └── schema.prisma
│
├── public/
│   ├── arcportal-logo.png
│   └── portal-reference.png
│
├── README.md
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

---

# 9. Pricing Logic

Create a clear pricing function in:

```txt
lib/pricing.ts
```

Use this logic for MVP:

```ts
export function calculatePrice(durationHours: number, speedMbps: number) {
  const baseHourlyRate = 12;
  const speedMultiplier = Math.max(speedMbps / 10, 0.5);

  let durationDiscount = 1;

  if (durationHours >= 24 * 30) {
    durationDiscount = 0.55;
  } else if (durationHours >= 24 * 7) {
    durationDiscount = 0.65;
  } else if (durationHours >= 24) {
    durationDiscount = 0.75;
  } else if (durationHours >= 6) {
    durationDiscount = 0.9;
  }

  const rawPrice = durationHours * baseHourlyRate * speedMultiplier * durationDiscount;

  return Math.max(10, Math.round(rawPrice));
}
```

The UI should show friendly duration labels:

```txt
1 Hour
3 Hours
6 Hours
12 Hours
1 Day
3 Days
7 Days
15 Days
30 Days
```

Speed options should be:

```txt
2 Mbps
5 Mbps
10 Mbps
20 Mbps
30 Mbps
50 Mbps
75 Mbps
100 Mbps
```

---

# 10. Captive Portal Code Requirements

The captive portal must be the highest quality part of this MVP.

Use:

- `useState` for selected duration and speed.
- `calculatePrice()` for live pricing.
- Framer Motion for card entry and payment states.
- Payment sheet as a bottom sheet on mobile.
- Toast or inline success/failure messages.
- Strong visual hierarchy.
- Clean Filipino-friendly payment labels:
  - GCash
  - Maya
  - Credit / Debit Card
- Trust-building micro-copy:
  - “Secure checkout”
  - “Instant access after payment”
  - “No account required”
  - “Powered by ArcPortal”

---

# 11. Payment Flow

Payment is simulated.

Flow:

1. User taps “Connect Now.”
2. Payment sheet opens.
3. User selects payment method.
4. User taps “Pay ₱{price}.”
5. Show loading state:
   - “Processing secure payment…”
6. After 1.5 seconds:
   - 90% chance success.
   - 10% chance failure.
7. On success:
   - Create mock session object.
   - Redirect to success page or show success component.
8. On failure:
   - Show friendly error:
     - “Payment could not be completed. Please try another method.”

---

# 12. Session Success Screen

Success screen must show:

- Animated success icon.
- “You’re connected!”
- Session ID.
- Duration.
- Speed.
- Amount paid.
- Live countdown timer.
- “Browse the Internet” button.
- Small note:
  - “Your access will automatically expire when the timer ends.”

The countdown must work in the browser using client-side state.

---

# 13. Dashboard Requirements

Dashboard should be clean and credible, not overly complicated.

## Sidebar Items

```txt
Overview
Hotspots
Plans
Sessions
Analytics
Settings
```

## Overview Metrics

Use mock data:

```txt
Revenue Today: ₱8,450
Active Users: 126
Hotspots Online: 12 / 14
Transactions Today: 234
```

## Hotspots Table

Columns:

```txt
Name
Location
Status
Active Users
Revenue Today
Portal Link
```

## Plans Table

Columns:

```txt
Plan Name
Duration
Speed
Price
Status
Actions
```

## Sessions Table

Columns:

```txt
User/Device
Hotspot
Speed
Time Remaining
Payment Method
Status
Actions
```

Actions:

```txt
Extend
Disconnect
```

---

# 14. Database Schema

Create this Prisma schema:

```prisma
model Tenant {
  id            String        @id @default(cuid())
  name          String
  slug          String        @unique
  businessType  String?
  logoUrl       String?
  primaryColor  String?
  status        TenantStatus  @default(ACTIVE)

  users         User[]
  hotspots      Hotspot[]
  plans         Plan[]
  sessions      Session[]
  transactions  Transaction[]
  vouchers      Voucher[]

  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
}

model User {
  id        String   @id @default(cuid())
  tenantId  String?
  tenant    Tenant?  @relation(fields: [tenantId], references: [id])

  email     String   @unique
  name      String?
  role      UserRole @default(TENANT_OWNER)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Hotspot {
  id            String        @id @default(cuid())
  tenantId      String
  tenant        Tenant        @relation(fields: [tenantId], references: [id])

  name          String
  slug          String
  location      String
  status        HotspotStatus @default(ONLINE)

  plans         Plan[]
  sessions      Session[]
  transactions  Transaction[]

  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  @@unique([tenantId, slug])
}

model Plan {
  id            String   @id @default(cuid())
  tenantId      String
  tenant        Tenant   @relation(fields: [tenantId], references: [id])

  hotspotId     String?
  hotspot       Hotspot? @relation(fields: [hotspotId], references: [id])

  name          String
  durationHours Int
  speedMbps     Int
  price         Int
  isActive      Boolean  @default(true)

  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model Session {
  id             String        @id @default(cuid())
  tenantId       String
  tenant         Tenant        @relation(fields: [tenantId], references: [id])

  hotspotId      String
  hotspot        Hotspot       @relation(fields: [hotspotId], references: [id])

  deviceMac      String?
  ipAddress      String?
  speedMbps      Int
  durationHours  Int
  startedAt      DateTime      @default(now())
  expiresAt      DateTime
  status         SessionStatus @default(ACTIVE)

  transaction    Transaction?

  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt
}

model Transaction {
  id            String        @id @default(cuid())
  tenantId      String
  tenant        Tenant        @relation(fields: [tenantId], references: [id])

  hotspotId     String
  hotspot       Hotspot       @relation(fields: [hotspotId], references: [id])

  sessionId     String?       @unique
  session       Session?      @relation(fields: [sessionId], references: [id])

  amount        Int
  currency      String        @default("PHP")
  paymentMethod PaymentMethod
  status        PaymentStatus @default(PENDING)
  reference     String?

  createdAt     DateTime      @default(now())
}

model Voucher {
  id             String   @id @default(cuid())
  tenantId       String
  tenant         Tenant   @relation(fields: [tenantId], references: [id])

  code           String
  discountType   String
  discountValue  Int
  maxUses        Int?
  usedCount      Int      @default(0)
  expiresAt      DateTime?
  isActive       Boolean  @default(true)

  createdAt      DateTime @default(now())

  @@unique([tenantId, code])
}

enum TenantStatus {
  ACTIVE
  SUSPENDED
  CANCELLED
}

enum UserRole {
  PLATFORM_ADMIN
  TENANT_OWNER
  TENANT_ADMIN
  TENANT_STAFF
  TENANT_VIEWER
}

enum HotspotStatus {
  ONLINE
  OFFLINE
  DEGRADED
}

enum SessionStatus {
  ACTIVE
  EXPIRED
  DISCONNECTED
}

enum PaymentStatus {
  PENDING
  SUCCESS
  FAILED
  REFUNDED
}

enum PaymentMethod {
  GCASH
  MAYA
  CARD
  VOUCHER
}
```

---

# 15. Tenant-Aware Mock Data

Create mock data that demonstrates multi-tenancy.

Example tenants:

```txt
Juan Cafe
Hotel Surigao
HVGTEC Demo
```

Each tenant should have its own:

- Hotspots
- Plans
- Sessions
- Transactions
- Vouchers

The dashboard should only display data from the selected or authenticated tenant.

---

# 16. Hardware Integration Notes for README

Add a README section explaining future production integration.

ArcPortal can integrate with:

## UniFi

Possible approach:

- Use UniFi captive portal external redirect.
- User is redirected to ArcPortal.
- ArcPortal collects payment.
- After payment success, ArcPortal authorizes the client through UniFi Controller API.
- Session expiration triggers deauthorization.
- Works with UniFi gateways and APs.

## OpenWRT

Possible approach:

- Use NoDogSplash, CoovaChilli, or OpenNDS.
- Redirect unauthenticated clients to ArcPortal.
- ArcPortal receives client MAC/IP.
- After payment, ArcPortal calls router/API/firewall rule to allow access.
- Session expiration removes the rule.

## MikroTik

Possible approach:

- Use MikroTik Hotspot.
- Redirect login page to ArcPortal.
- ArcPortal creates temporary user/voucher or calls RouterOS API.
- Session expiration disables/removes the user.

## RADIUS

Recommended scalable architecture:

- ArcPortal creates session.
- FreeRADIUS handles authentication and accounting.
- NAS devices send accounting packets.
- ArcPortal dashboard reads session data.
- Supports wired and wireless clients.
- Better long-term option for vendor-agnostic authentication across UniFi, MikroTik, OpenWRT, wired switches, and wireless APs.

---

# 17. README Requirements

Create a comprehensive `README.md` with:

1. Product overview.
2. Screenshots placeholder section.
3. Tech stack.
4. Setup instructions.
5. Environment variables.
6. Local development command.
7. Database setup.
8. Mock payment behavior.
9. Multi-tenant architecture explanation.
10. Project structure.
11. Hardware integration notes.
12. Future roadmap.
13. Known MVP limitations.

---

# 18. Future Enhancements

Add a roadmap section with:

- Real GCash/Maya payment integration.
- Card payment gateway integration.
- Voucher bulk generation.
- QR code landing pages per hotspot.
- Family/group WiFi plans.
- Speed test after successful login.
- Offline voucher purchase mode.
- SMS login/OTP.
- RADIUS accounting.
- UniFi Controller integration.
- MikroTik RouterOS integration.
- OpenWRT/OpenNDS integration.
- Wired client authentication.
- Revenue sharing for venue partners.
- Multi-tenant SaaS billing.
- White-label portals.
- Custom tenant branding.
- AI pricing recommendations.
- AI support chatbot for end users.
- Franchise/operator revenue sharing.
- Partner dashboard.
- Hotspot uptime monitoring.
- Network health monitoring.
- Captive portal A/B testing.

---

# 19. Acceptance Criteria

The MVP is complete only when:

- The captive portal looks close to the provided reference image.
- Sliders update price instantly.
- Payment modal works.
- Payment simulation includes loading, success, and failure states.
- Success screen has a live countdown.
- Dashboard has all major pages.
- Mock data is realistic.
- Multi-tenancy is included in the schema.
- Major tables include `tenantId`.
- Dashboard data is tenant-filtered.
- Captive portal route includes tenant and hotspot slugs.
- Platform admin route placeholders exist.
- Database schema is included.
- README is complete.
- App runs without TypeScript errors.
- App is responsive on mobile and desktop.
- Code is organized into reusable components.
- UI feels premium, trustworthy, and payment-ready.

---

# 20. Implementation Order

Build in this exact order:

1. Set up Next.js, TypeScript, Tailwind, shadcn/ui, Framer Motion.
2. Create global theme and design tokens.
3. Add ArcPortal logo component.
4. Create tenant-aware routing structure.
5. Build captive portal UI.
6. Add pricing logic.
7. Add voucher input.
8. Add payment sheet.
9. Add success screen with countdown.
10. Add tenant-aware mock data.
11. Build dashboard shell and sidebar.
12. Add overview metrics.
13. Add hotspot, plan, session, analytics, and settings pages.
14. Add platform admin placeholder routes.
15. Add Prisma schema.
16. Write README.
17. Polish UI spacing, animations, empty states, and responsiveness.

---

# 21. First Deliverable

Start by building the **Captive Portal**.

This is the most important screen.

It must be polished enough that a customer can immediately understand the product vision.

After that, continue with the multi-tenant dashboard and backend schema.

---

# 22. Final Instruction to Replit

Build the project now.

Do not only describe the solution.

Create the actual files, components, routes, styling, schema, mock data, dashboard pages, platform admin placeholders, and README.

Use mock data where needed, but structure everything so Supabase, real payment APIs, UniFi, MikroTik, OpenWRT, FreeRADIUS, and wired/wireless authentication integrations can be added later without rewriting the whole app.

The final result should feel like the foundation of a real premium SaaS product, not just a demo.
