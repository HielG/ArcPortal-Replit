---
name: Router access grant pattern
description: How ArcPortal authorizes devices on the local router after Xendit payment confirms.
---

# Router access grant pattern

## The rule
Two distinct grant mechanisms exist — choose based on router hardware:

### 1. UniFi External Hotspot API (server-side, PREFERRED for Ubiquiti)
- Requires UniFi Network 9.1.105+
- UniFi AP redirects guest to portal with `?id=CLIENT_MAC&ap=AP_MAC&ssid=...&url=ORIGINAL_URL`
  - Note: `id` = client MAC (NOT `mac`). portal/index.tsx captures `qs.get("id") ?? qs.get("mac")`
- After Xendit payment, ArcPortal's server calls UniFi REST API server-side:
  `POST /v1/sites/{siteId}/clients/{normalizedMac}/actions` with `{"action":"AUTHORIZE_GUEST_ACCESS"}`
  `Authorization: Bearer {apiKey}`
- MAC normalization required: lowercase with colons (`aa:bb:cc:dd:ee:ff`)
- Controller must be reachable from internet (self-hosted or UniFi Cloud). No browser redirect needed.
- Config stored per-hotspot: `unifiControllerUrl`, `unifiApiKey` (write-only), `unifiSiteId`

### 2. Browser Redirect (client-side, for CoovaChilli / MikroTik / OpenWrt)
- Cloud server cannot reach on-prem router behind NAT → browser does the redirect instead
- Router injects `?mac=CLIENT_MAC&ip=CLIENT_IP&url=ORIGINAL_URL` into the portal redirect
- After payment, paid.tsx detects `routerAuthUrl` and `window.location.href = routerAuthUrl`
- Template placeholders: `{mac}`, `{ip}`, `{redirect}`
- `routerType = BROWSER_REDIRECT`, config field: `routerAuthUrlTemplate`

## IMPORTANT: EdgeRouter has NO native captive portal
- EdgeRouter is a pure router (no "Services → Captive Portal" in GUI, no set service captive-portal CLI)
- CoovaChilli is third-party, requires EdgeOS 1.x, SSH-level config — NOT supported in ArcPortal presets
- For Ubiquiti: use UniFi (routerType=UNIFI_API), not EdgeRouter

## Presets in dashboard (BROWSER_REDIRECT only)
- MikroTik Hotspot
- OpenWrt / Nodogsplash
- CoovaChilli (HS_REDIR)
EdgeRouter deliberately excluded.

## Architecture note
- `pending_payments.deviceMac` populated from `?id=` (UniFi) or `?mac=` (others)
- `routerType` column on hotspots: NONE | UNIFI_API | BROWSER_REDIRECT
- `unifiApiKey` never returned in GET responses; `hasUnifiApiKey` boolean returned instead
- For UNIFI_API: `payment-status` returns no `routerAuthUrl` → paid.tsx goes straight to success page
- For BROWSER_REDIRECT: `payment-status` returns `routerAuthUrl` → paid.tsx shows countdown + redirect
