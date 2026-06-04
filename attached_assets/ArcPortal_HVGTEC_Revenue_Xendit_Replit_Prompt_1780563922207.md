# ArcPortal by HVGTEC — Revenue Model, Xendit, Revenue Split & Payout Module Prompt

You are building the **HVGTEC revenue, payment gateway, revenue-share, and payout module** for **ArcPortal**, a multi-tenant WiFi monetization platform for wired and wireless client access.

Focus only on the business model and payment architecture.

Do not build the full ArcPortal captive portal UI in this task.

This module must define how HVGTEC earns from operators, how Xendit/payment gateway fees are handled, how revenue is split, and how operator payouts are tracked.

---

## 1. Business Context

ArcPortal is powered by **HVGTEC**.

HVGTEC provides the SaaS platform that allows operators to monetize wired and wireless internet access through:

- Captive portal access
- Session-based internet packages
- Voucher support
- Payment-ready WiFi access
- Owner dashboard
- Revenue tracking
- Wired/wireless authentication readiness

Operators are businesses or individuals using ArcPortal to sell internet access to their customers.

Examples of operators:

- Cafes
- Resorts
- Hotels
- Co-working spaces
- Dormitories
- Apartment operators
- Piso WiFi operators
- LGUs/public venues
- Schools
- Transport terminals
- Malls
- Small ISPs

---

## 2. Default HVGTEC Commercial Model

Use this as the default pricing model:

```txt
ArcPortal Self-Service Partner

One-time onboarding fee: ₱5,000
HVGTEC platform share: 10% of net collected WiFi sales
Operator share: 90% of net collected WiFi sales
Monthly platform fee: ₱0 during launch period
```

The onboarding fee is not a router installation fee. It is an activation fee for the ArcPortal business account.

The onboarding fee includes:

```txt
Tenant/business account activation
1 hotspot/location
Standard ArcPortal captive portal
Dashboard access
Plan builder
Voucher support
QR/link generation
Access to setup guides/manuals
Basic support
```

The onboarding fee does not include:

```txt
On-site installation
Router configuration
Network troubleshooting
Custom integration
Custom coding
RADIUS deployment
Hardware replacement
ISP configuration
Special payment gateway setup
```

Optional paid assistance may be offered separately.

---

## 3. Launch Promo Option

Also include a launch promo option:

```txt
ArcPortal Launch Promo

One-time onboarding fee: ₱2,000
HVGTEC platform share: 10% of net collected WiFi sales
Operator share: 90% of net collected WiFi sales
Limited to selected early/beta operators
```

Important:

The ₱2,000 fee must not appear as the normal price.

It should be displayed as:

```txt
Limited Launch Promo
For selected early operators only
Regular onboarding fee: ₱5,000
```

---

## 4. Revenue Basis

HVGTEC’s platform share must be calculated from **net collected WiFi sales**, not gross sales.

Correct revenue flow:

```txt
Customer Payment
  - Xendit / Payment Gateway Fee
  - Refunds
  - Failed or cancelled transactions
  = Net Collected WiFi Sales
      - HVGTEC Platform Share
      = Operator Payout
```

Default rule:

```txt
Payment gateway fees are deducted first.
HVGTEC receives 10% of net collected WiFi sales.
Operator receives 90% of net collected WiFi sales.
```

Do not calculate HVGTEC’s 10% from gross sales unless explicitly configured.

---

## 5. Example Revenue Split

Example:

```txt
Gross WiFi Sales: ₱50,000
Payment Gateway Fees: ₱1,150
Refunds: ₱0
Failed Transactions: ₱0

Net Collected WiFi Sales: ₱48,850

HVGTEC 10% Platform Share: ₱4,885
Operator 90% Share: ₱43,965
```

Use this language:

```txt
HVGTEC earns only from successful paid WiFi sessions after payment gateway fees, refunds, and failed transactions are excluded.
```

---

## 6. Payment Gateway Ownership Model

ArcPortal must support two payment gateway ownership modes.

---

### Mode 1 — HVGTEC-Managed Xendit

This is the default mode for self-service operators.

Flow:

```txt
Customer pays
→ HVGTEC Xendit account
→ Xendit deducts payment gateway fee
→ ArcPortal calculates net collected WiFi sales
→ HVGTEC keeps platform share
→ Operator receives payout
```

Best for:

```txt
Small cafes
Small resorts
Piso WiFi operators
Dormitories
Waiting areas
Small offices
Barangay/community hotspots
Self-service operators
```

Advantages:

```txt
Easier onboarding
One payment integration
Operators do not need their own Xendit account
HVGTEC can enforce platform share automatically
Simpler reporting
Faster market adoption
Better self-service experience
```

This should be the MVP default.

---

### Mode 2 — Operator-Managed Xendit

This is optional for larger or enterprise operators.

Flow:

```txt
Customer pays
→ Operator Xendit account
→ Xendit deducts payment gateway fee
→ Operator receives funds
→ HVGTEC invoices or charges platform fee/revenue share
```

Best for:

```txt
Hotels
Malls
LGUs
Campuses
Large venues
Business chains
Enterprise clients
Operators with their own finance/accounting team
```

Advantages:

```txt
Operator owns the payment account
Less fund custody responsibility for HVGTEC
Better for enterprise accounting
More flexible for custom contracts
```

For MVP, this mode can exist as a selectable setting but does not need full Xendit credential management yet.

---

## 7. Recommended Launch Default

Use this as the launch default:

```txt
Default payment owner: HVGTEC_MANAGED
Payment processor: Xendit-ready, simulated in MVP
Revenue basis: Net collected WiFi sales
HVGTEC share: 10%
Operator share: 90%
Payout schedule: Weekly
Minimum payout threshold: ₱1,000
```

Operators should be able to see:

```txt
Gross sales
Gateway fees
Net collected sales
HVGTEC share
Operator share
Payout status
Next payout estimate
```

---

## 8. Onboarding Payment Terms

During operator onboarding, show this business model clearly:

```txt
Onboarding Fee: ₱5,000
HVGTEC Platform Share: 10% of net collected WiFi sales
Operator Share: 90% of net collected WiFi sales
Monthly Platform Fee: ₱0 during launch period
Payment Gateway Fees: Deducted before revenue sharing
Payout Schedule: Weekly, subject to minimum payout threshold
```

Add agreement checkbox:

```txt
I understand and agree that payment gateway fees are deducted first, and HVGTEC’s platform share is calculated from net collected WiFi sales.
```

Operator cannot continue unless this is checked.

---

## 9. Payout Details Collection

For HVGTEC-managed payment mode, collect payout details:

```txt
Payout recipient name
Payout method
Bank or e-wallet name
Account number or mobile number
Preferred payout schedule
```

Payout method options:

```txt
Bank Transfer
GCash
Maya
Manual Settlement
```

Payout schedule options:

```txt
Weekly
Biweekly
Monthly
Manual
```

Minimum payout threshold default:

```txt
₱1,000
```

---

## 10. Dashboard Requirements

Create or update this dashboard route:

```txt
/dashboard/business-model
```

Show:

```txt
Package selected
Onboarding fee
Onboarding payment status
Payment gateway owner
Payment processor
Revenue basis
HVGTEC share percentage
Operator share percentage
Monthly platform fee
Gross WiFi sales
Gateway fees
Refunds
Net collected WiFi sales
HVGTEC platform share
Operator payout
Payout schedule
Minimum payout amount
Last payout status
Next payout estimate
```

Add a clear revenue breakdown card.

Example display:

```txt
Gross WiFi Sales: ₱50,000
Gateway Fees: -₱1,150
Net Collected Sales: ₱48,850

HVGTEC Share: ₱4,885
Operator Payout: ₱43,965
```

Use transparent copy:

```txt
Gateway fees are deducted before revenue sharing.
Your payout is calculated from net collected sales.
HVGTEC earns only when your WiFi earns.
```

---

## 11. Platform Admin Requirements

Create or update this admin route:

```txt
/admin/billing
```

Show platform-wide metrics:

```txt
Total onboarding revenue
Total gross WiFi sales
Total gateway fees
Total refunds
Total net collected sales
Total HVGTEC platform share
Total operator payouts pending
Total operator payouts paid
Active HVGTEC-managed tenants
Active operator-managed tenants
```

Add tenant revenue table columns:

```txt
Tenant
Business Type
Payment Gateway Owner
Package
Onboarding Fee
Onboarding Status
Gross Sales
Gateway Fees
Net Collected Sales
HVGTEC Share
Operator Share
Payout Status
Payout Method
Last Payout Date
```

---

## 12. Data Model Requirements

Update the schema to support HVGTEC revenue, Xendit readiness, and payout tracking.

---

### Tenant Fields

Add or include:

```prisma
packageSelected String?
onboardingFee Int?
revenueSharePercentage Int @default(10)
monthlyPlatformFee Int @default(0)
onboardingPaymentStatus OnboardingPaymentStatus @default(PENDING)
termsAccepted Boolean @default(false)
termsAcceptedAt DateTime?
activatedAt DateTime?

paymentGatewayOwner PaymentGatewayOwner @default(HVGTEC_MANAGED)
paymentProcessor String? @default("XENDIT_READY")
xenditAccountType XenditAccountType?
operatorPayoutMethod String?
operatorPayoutName String?
operatorPayoutAccount String?
operatorPayoutSchedule PayoutSchedule @default(WEEKLY)
minimumPayoutAmount Int @default(1000)
```

---

### Transaction Fields

Add or include:

```prisma
grossAmount Int
gatewayFee Int @default(0)
refundAmount Int @default(0)
netCollectedAmount Int
hvgtecShare Int
operatorShare Int
paymentMethod PaymentMethod
status PaymentStatus
reference String?
```

---

### OnboardingPayment Model

Add:

```prisma
model OnboardingPayment {
  id            String        @id @default(cuid())
  tenantId      String
  tenant        Tenant        @relation(fields: [tenantId], references: [id])

  amount        Int
  currency      String        @default("PHP")
  paymentMethod PaymentMethod
  status        PaymentStatus @default(PENDING)
  reference     String?

  createdAt     DateTime      @default(now())
}
```

---

### OperatorPayout Model

Add:

```prisma
model OperatorPayout {
  id              String       @id @default(cuid())
  tenantId        String
  tenant          Tenant       @relation(fields: [tenantId], references: [id])

  grossSales      Int
  gatewayFees     Int
  refundAmount    Int          @default(0)
  netCollected    Int
  hvgtecShare     Int
  operatorShare   Int

  payoutMethod    String?
  payoutAccount   String?
  status          PayoutStatus @default(PENDING)
  reference       String?

  periodStart     DateTime
  periodEnd       DateTime
  paidAt          DateTime?

  createdAt       DateTime     @default(now())
}
```

---

### Required Enums

Add:

```prisma
enum OnboardingPaymentStatus {
  PENDING
  PAID
  FAILED
  WAIVED
}

enum PaymentGatewayOwner {
  HVGTEC_MANAGED
  OPERATOR_MANAGED
}

enum XenditAccountType {
  MASTER_ACCOUNT
  SUB_ACCOUNT
  DIRECT_OPERATOR_ACCOUNT
}

enum PayoutSchedule {
  WEEKLY
  BIWEEKLY
  MONTHLY
  MANUAL
}

enum PayoutStatus {
  PENDING
  PROCESSING
  PAID
  FAILED
  HELD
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
  BANK_TRANSFER
  VOUCHER
}
```

Make sure all Prisma relations are valid.

---

## 13. Revenue Calculation Helpers

Create this file:

```txt
lib/revenue-share.ts
```

Include:

```ts
export function calculateNetCollectedSales({
  grossSales,
  gatewayFees = 0,
  refunds = 0,
}: {
  grossSales: number;
  gatewayFees?: number;
  refunds?: number;
}) {
  return Math.max(0, grossSales - gatewayFees - refunds);
}

export function calculateHvgtecShareFromNet(
  netCollectedSales: number,
  percentage = 10
) {
  return Math.round(netCollectedSales * (percentage / 100));
}

export function calculateOperatorShareFromNet(
  netCollectedSales: number,
  percentage = 10
) {
  return netCollectedSales - calculateHvgtecShareFromNet(netCollectedSales, percentage);
}

export function calculateRevenueSplit({
  grossSales,
  gatewayFees = 0,
  refunds = 0,
  hvgtecPercentage = 10,
}: {
  grossSales: number;
  gatewayFees?: number;
  refunds?: number;
  hvgtecPercentage?: number;
}) {
  const netCollectedSales = calculateNetCollectedSales({
    grossSales,
    gatewayFees,
    refunds,
  });

  const hvgtecShare = calculateHvgtecShareFromNet(
    netCollectedSales,
    hvgtecPercentage
  );

  const operatorShare = netCollectedSales - hvgtecShare;

  return {
    grossSales,
    gatewayFees,
    refunds,
    netCollectedSales,
    hvgtecShare,
    operatorShare,
  };
}
```

Use these helpers in:

```txt
/dashboard/business-model
/admin/billing
/admin/tenants
```

---

## 14. Mock Data Requirements

Create mock data demonstrating both payment modes.

Example 1:

```txt
Tenant: Juan Cafe
Payment Gateway Owner: HVGTEC_MANAGED
Package: Self-Service Partner
Onboarding Fee: ₱5,000
Onboarding Status: Paid
Gross Sales: ₱50,000
Gateway Fees: ₱1,150
Net Collected Sales: ₱48,850
HVGTEC Share: ₱4,885
Operator Share: ₱43,965
Payout Status: Pending
```

Example 2:

```txt
Tenant: Hotel Surigao
Payment Gateway Owner: OPERATOR_MANAGED
Package: Enterprise
Onboarding Fee: Custom
Gross Sales: ₱180,000
Gateway Fees: Handled by operator
HVGTEC Billing: Custom contract
```

Example 3:

```txt
Tenant: HVGTEC Demo
Payment Gateway Owner: HVGTEC_MANAGED
Package: Launch Promo
Onboarding Fee: ₱2,000
Gross Sales: ₱12,000
Gateway Fees: ₱276
Net Collected Sales: ₱11,724
HVGTEC Share: ₱1,172
Operator Share: ₱10,552
```

---

## 15. Copywriting Requirements

Use simple, transparent, premium language.

Recommended copy:

```txt
Gateway fees are deducted before revenue sharing.
HVGTEC earns only from successful paid WiFi sessions.
Your operator share is calculated transparently.
Payouts are scheduled weekly or monthly.
For small operators, HVGTEC-managed payments make onboarding faster.
Enterprise operators may use their own payment gateway account.
```

Avoid vague or negative wording:

```txt
Hidden fees may apply.
We take a cut.
Processing may vary.
```

Use better wording:

```txt
Payment gateway fees
Platform share
Operator payout
Net collected sales
Successful paid sessions
Revenue basis
```

---

## 16. Acceptance Criteria

This module is complete when:

- HVGTEC revenue model is clearly represented.
- ₱5,000 onboarding is the standard self-service price.
- ₱2,000 onboarding is marked only as launch promo.
- 10% HVGTEC share is calculated from net collected WiFi sales.
- Gateway fees are deducted before revenue sharing.
- System supports HVGTEC-managed and operator-managed gateway modes.
- HVGTEC-managed mode is the default.
- Operator payout details can be collected.
- Dashboard business model page shows transparent revenue split.
- Admin billing page shows platform-wide revenue and payout metrics.
- Prisma schema includes onboarding, revenue-share, payment gateway, and payout fields.
- Revenue helper functions are implemented.
- Mock data demonstrates both payment gateway ownership modes.
- Copywriting is transparent, premium, and business-friendly.
- The module is ready for future Xendit integration.
