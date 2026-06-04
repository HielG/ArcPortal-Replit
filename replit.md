# ArcPortal

Premium multi-tenant WiFi captive portal and owner dashboard SaaS platform for the Philippine market. Business owners deploy self-service WiFi hotspots; their customers pay via GCash, Maya, or card directly on the captive portal.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/arcportal run dev` — run the web app (port 24042)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (port 8080), Pino logging
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec at `lib/api-spec/openapi.yaml`)
- Web: React 19 + Vite 7, TailwindCSS v4, shadcn/ui, Framer Motion
- Build: esbuild (CJS bundle for API)

## Where things live

- `artifacts/api-server/` — Express API with mock in-memory data (`src/lib/mockData.ts`)
- `artifacts/arcportal/` — React web app (captive portal + owner dashboard + admin pages)
- `lib/api-spec/openapi.yaml` — source of truth for all API contracts
- `lib/api-client-react/` — auto-generated React Query hooks (run `codegen` to refresh)
- `lib/db/` — Drizzle schema (`src/schema.ts`) and migrations

## Architecture decisions

- **Multi-tenant**: All data is scoped by `tenantId`. Routes like `/api/tenants/:tenantId/hotspots` use `mergeParams: true` — TypeScript requires `req.params as { tenantId: string }` casts because TS doesn't auto-merge parent route params.
- **Generated API client**: Never write fetch calls by hand. Always run `codegen` after changing `openapi.yaml`. Mutation hooks take flat objects `{ tenantId, data }` — NOT `{ params: { tenantId }, data }`.
- **Mock data first**: API routes serve from in-memory arrays in `mockData.ts`. Real DB queries (via Drizzle) are ready but wired separately when multi-tenant auth is added.
- **Portal is standalone**: The captive portal lives at `/portal/:tenantSlug/:hotspotSlug` and is designed to run on a hotspot's redirect page — no authentication required.
- **Philippine peso**: All pricing is in ₱ (PHP). Payment methods are GCash, Maya, and Card.

## Product

- **Captive Portal** (`/portal/:tenantSlug/:hotspotSlug`): Customers land here after connecting to WiFi. They pick duration + speed via sliders, pay via GCash/Maya/Card (simulated, 90% success rate), then get a countdown success screen. Fully mobile-first.
- **Owner Dashboard** (`/dashboard`): Overview (stats + charts), Hotspots (manage APs), Plans (pricing), Sessions (live view + extend/disconnect), Analytics, Settings.
- **Platform Admin** (`/admin`): Tenant management, billing, and system settings (placeholder).
- **Demo tenants**: HVGTEC Demo (`t1`), Juan Cafe (`t2`), Hotel Surigao (`t3`).

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Express routes with `mergeParams: true` require explicit `req.params as { tenantId: string }` — TypeScript won't infer merged parent params automatically.
- Orval generates flat mutation signatures: `mutate({ tenantId, data })` NOT `mutate({ params: { tenantId }, data })`.
- Always restart the API workflow after code changes (`pnpm run build` is part of dev script).
- Vite proxy: all `/api/*` requests in the browser are proxied to `localhost:8080` via `vite.config.ts`.
- `SessionStatus.DISCONNECTED` is in the generated schema but not in the initial `mockData.ts` union — use `as typeof SESSIONS[0]["status"]` when assigning it.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
