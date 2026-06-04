---
name: Router access grant pattern
description: How ArcPortal authorizes devices on the local router after Xendit payment confirms.
---

# Router access grant pattern

## The rule
ArcPortal's API server runs in the cloud (Replit). The operator's EdgeRouter/UniFi/MikroTik sits on-premises behind NAT. The server **cannot** call the router directly. Authorization must happen via the **guest's browser**, which is on the same LAN as the router.

**Why:** Cloud → local NAT traversal is not feasible without exposing the router's management port to the internet, which is a security risk most operators won't accept.

## How to apply
1. `pending_payments` stores `device_mac`, `device_ip`, `original_url` captured from the router's redirect query params (`?mac=&ip=&url=`).
2. `hotspots.router_auth_url_template` holds the per-hotspot URL template with `{mac}`, `{ip}`, `{redirect}` placeholders.
3. The `/api/portal/payment-status/:id` endpoint constructs `routerAuthUrl` (template + substituted values) and returns it with the PAID status.
4. The `/portal/.../paid` page detects `routerAuthUrl`, shows a 3-second countdown, then `window.location.href = routerAuthUrl` — the browser (on the LAN) hits the router and gets authorized.

## Router preset templates
- EdgeRouter: `http://192.168.1.1:8888/cgi-bin/index?command=authorize&mac={mac}&ip={ip}&url={redirect}`
- UniFi: `http://192.168.1.1:8880/guest/s/default/?mac={mac}&url={redirect}`
- MikroTik Hotspot: `http://192.168.88.1/login?username=user&password=&dst={redirect}&mac={mac}`
- OpenWrt/Nodogsplash: `http://192.168.1.1:2050/nodogsplash_auth/?tok=TOKEN&redir={redirect}`
