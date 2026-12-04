# Ethical Academy — Offline Authorization & Bounded Lease Policy

## 1. Architectural Reality & Security Honesty

`ethicalacademy.cyberbodha.com` (`cyberbodha-cehv13-AI`) is an **offline-first CEH v13 AI classroom application** using browser IndexedDB persistence and supporting a standalone offline HTML bundle (`npm run build:standalone`).

**Honest Security Statement:** A completely disconnected browser that already holds cached static assets in memory or IndexedDB **cannot** enforce instantaneous server-side revocation while offline. We do not pretend otherwise. Instead, CyberBodha enforces strict server/edge security online and bounds disconnected usage with cryptographically signed, short-lived authorization leases.

## 2. Five Explicit Authorization States

| State | Detection Mechanism | Access Behavior | Revocation Behavior |
| :--- | :--- | :--- | :--- |
| **1. Standalone Offline Classroom Build** | `file://` protocol, `window.__CYBERBODHA_STANDALONE__`, or unconfigured local dev | Full offline classroom learning & IndexedDB persistence (unchanged) | Controlled via physical/classroom distribution by instructor |
| **2. Online Authenticated & Authorized** | Cloudflare Pages Edge `_middleware.ts` validates host-only `HttpOnly` OIDC session + live `POST auth.cyberbodha.com/api/v1/entitlements/verify` for `ceh-v13-ai-ethical-hacking` | Protected HTML, JS bundles, modules, labs, assessments, downloads, and `/api/progress` sync allowed; edge mints a **Bounded Offline Lease** (max 24h, capped by `enrollment.expires_at`) | Every online request & sync verifies live status against `auth.cyberbodha.com` |
| **3. Previously Authorized Offline Access (Valid Lease)** | Browser loses network while `now < lease.leaseExpiresAt` and `now < lease.enrollmentExpiresAt` | Previously loaded IndexedDB learning state remains accessible with an explicit **"Offline Lease Active"** status indicator; progress saves locally to IndexedDB | Bounded strictly by `OFFLINE_LEASE_MAX_HOURS` (default `24h`, max `72h`) |
| **4. Offline Lease Expired** | Browser remains disconnected past `lease.leaseExpiresAt` | Displays mandatory reconnect banner locking online sync until re-authenticated | Cannot renew lease without passing live `auth.cyberbodha.com` check |
| **5. Online Expired or Revoked** | Next online page load, `/api/auth/session` probe, or `/api/progress` call | Cloudflare Edge immediately returns **HTTP `403 Forbidden`** (HTML Access Revoked gate for browsers, JSON `ENTITLEMENT_DENIED` for APIs); client immediately clears any cached offline lease | **Immediate enforcement online** — protected bundles & progress sync are blocked at the edge |

## 3. Online Progress Synchronization Policy

- Progress snapshots are persisted locally in IndexedDB (`cyberbodha_cehv13_m02_db`) at all times so learners never lose work during transient disconnects.
- Online cloud synchronization (`GET`/`PUT /api/progress`) requires BOTH a verified OIDC session AND an active live CEH v13 AI entitlement from `auth.cyberbodha.com`.
- Storage keys are strictly derived server-side from `session.user.sub` (`cehv13:progress:<sub >`). Any student identifier supplied in client payloads is ignored for authorization and storage scoping (zero IDOR).
- If the optional free-tier Cloudflare KV namespace (`ETHICAL_PROGRESS_KV`) is not yet bound, `/api/progress` honestly reports `{ synced: false, reason: 'sync_storage_not_configured' }` while IndexedDB remains active.
