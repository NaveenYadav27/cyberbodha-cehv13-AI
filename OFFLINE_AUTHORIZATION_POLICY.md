# Ethical Academy — Offline Authorization & Bounded ES256 Lease Policy

## 1. Architectural Reality & Honest Revocation Limitation

`ethicalacademy.cyberbodha.com` (`cyberbodha-cehv13-AI`) is an **offline-first CEH v13 AI classroom application** using browser IndexedDB persistence (`cyberbodha_cehv13_m02_db`) and supporting a standalone offline HTML bundle (`npm run build:standalone`).

> **Mandatory Security Disclosure — Disconnected Revocation Limitation:**
> **Immediate revocation is impossible while a client is fully disconnected from the internet.** Once a browser already has static assets and IndexedDB state cached locally and loses network connectivity, no server can push a revocation signal to that offline device until connectivity resumes. CyberBodha does not claim instantaneous offline revocation. Instead, we enforce:
> 1. **Strict exact-course online enforcement** at Cloudflare Pages Edge (`functions/_middleware.ts`), requiring `ceh-v13-ai-ethical-hacking` specifically (`vapt-professional` is strictly separate and NEVER authorizes CEH v13 AI).
> 2. **Asymmetric ES256 cryptographically verifiable offline leases** with short bounded lifetimes (`OFFLINE_LEASE_MAX_HOURS`, default `24h`, capped at `72h`, and always capped by `enrollment_exp`).
> 3. **Immediate online revocation & lease purge** on the very first online page load, `/api/auth/session` probe, or `/api/progress` sync.

---

## 2. Asymmetric ES256 Offline Lease Cryptographic Design

Previously, an HMAC-signed lease could not be verified offline by the browser without exposing the server secret. This has been replaced with an **asymmetric ECDSA P-256 (`ES256`)** compact JWS lease:

- **Server-side signing (`functions/_lib/auth.ts`):**
  - Private key is stored exclusively in Cloudflare Pages Secret `OFFLINE_LEASE_SIGNING_PRIVATE_JWK` (never exposed to browser JS, HTML, or APIs).
  - Generate a fresh keypair via `npm run keygen:lease` (`scripts/generate-lease-key.mjs`).
  - Header: `{ "alg": "ES256", "typ": "cb-offline-lease+jwt", "kid": "<key-id>" }`.
  - Claims:
    - `iss`: Origin of Ethical Academy (`https://ethicalacademy.cyberbodha.com`)
    - `aud`: `"cyberbodha-cehv13-offline"`
    - `sub`: Authenticated CyberBodha user subject
    - `email`: Authenticated student email
    - `course_slugs`: `["ceh-v13-ai-ethical-hacking"]` (exact CEH v13 AI scope only; never `vapt-professional`)
    - `iat`: Issued-at Unix timestamp (seconds)
    - `exp`: `min(iat + OFFLINE_LEASE_MAX_HOURS * 3600, enrollment_exp)`
    - `enrollment_exp`: Enrollment expiration Unix timestamp (seconds) or `null` if non-expiring
    - `entitlement_version`: Positive integer entitlement version from `auth.cyberbodha.com`
- **Public key distribution:**
  - Served publicly (with private `d` stripped) at `GET /api/auth/lease-key` and included in `/api/auth/session`.
  - For maximum tamper resistance against localStorage public-key substitution, deployments should also pin the public JWK at build time via `VITE_OFFLINE_LEASE_PUBLIC_JWK`. When set, `src/lib/ecosystemAuth.ts` always prefers the build-pinned public JWK over any cached JWK in `localStorage`.
- **Client-side Web Crypto verification (`src/lib/ecosystemAuth.ts` → `verifyOfflineLeaseToken`):**
  - Rejects any public JWK containing private key material (`d`).
  - Verifies 3-segment JWS structure, `alg === 'ES256'`, `typ === 'cb-offline-lease+jwt'`, `kid === publicJwk.kid`, and ECDSA P-256 SHA-256 signature.
  - Verifies `aud === 'cyberbodha-cehv13-offline'`, non-empty `sub`, `course_slugs.includes('ceh-v13-ai-ethical-hacking')`, positive integer `entitlement_version`, `iat <= now + 60`, `exp >= iat`, `exp > now`, `enrollment_exp === null || (enrollment_exp > now && exp <= enrollment_exp)`.
  - Rejects forged, modified (e.g., altered `exp` or `course_slugs`), malformed, wrong-course, and expired leases.

---

## 3. Five Explicit Authorization States

| State | Detection Mechanism | Access Behavior | Revocation Behavior |
| :--- | :--- | :--- | :--- |
| **1. Standalone Offline Classroom Build** | `file://` protocol, `window.__CYBERBODHA_STANDALONE__`, or unconfigured local dev | Full offline classroom learning & IndexedDB persistence (unchanged) | Controlled via physical/classroom distribution by instructor |
| **2. Online Authenticated & Authorized** | Cloudflare Pages Edge `_middleware.ts` validates host-only `HttpOnly` OIDC session (`aud === 'ethicalacademy'`, `token_use === 'access'`) + live `POST auth.cyberbodha.com/api/v1/entitlements/verify` for `course_slug: "ceh-v13-ai-ethical-hacking"` | Protected HTML, JS bundles, modules, labs, assessments, downloads, and `/api/progress` sync allowed; edge mints an **ES256 Bounded Offline Lease** | Every online request & sync verifies live status against `auth.cyberbodha.com` |
| **3. Previously Authorized Offline Access (Valid Lease)** | Browser loses network and `verifyOfflineLeaseToken()` succeeds against ES256 public key | Previously loaded IndexedDB learning state remains accessible with **"Offline Lease Active"** indicator; progress saves locally to IndexedDB | Cannot enforce immediate server revocation while fully offline; bounded strictly by `exp` (<= `OFFLINE_LEASE_MAX_HOURS` and <= `enrollment_exp`) |
| **4. Offline Lease Expired or Invalid** | Browser remains disconnected past `exp`/`enrollment_exp` OR lease fails ES256 signature/claim verification | Displays mandatory reconnect banner locking online sync until re-authenticated | Cannot renew lease without passing live `auth.cyberbodha.com` check |
| **5. Online Expired or Revoked** | Next online page load, `/api/auth/session` probe, or `/api/progress` call | Cloudflare Edge immediately returns **HTTP `403 Forbidden`** (HTML Access Revoked gate for browsers, JSON `ENTITLEMENT_DENIED` for APIs); client immediately purges cached offline lease & JWK | **Immediate enforcement online** — protected bundles & progress sync are blocked at the edge |

---

## 4. Exact Course Isolation & Online Progress Synchronization

- **Exact Course Isolation:** Ethical Academy CEH v13 AI strictly requires `ceh-v13-ai-ethical-hacking` (or an explicit `admin`/`instructor` role bypass audited by `auth.cyberbodha.com`). A student enrolled only in `vapt-professional` or any SOC/GRC course receives HTTP `403 Forbidden` both at Cloudflare Edge and on `/api/progress`, and is never issued an offline lease.
- **Progress Persistence & IDOR Prevention:**
  - Progress snapshots are persisted locally in IndexedDB (`cyberbodha_cehv13_m02_db`) with `localStorage` fallback (`cyberbodha_cehv13_m02_state_v1`) so existing learner progress and standalone classroom workflows remain intact.
  - Online cloud synchronization (`GET`/`PUT /api/progress`) requires BOTH a verified OIDC session AND an active live `ceh-v13-ai-ethical-hacking` entitlement.
  - Storage keys are strictly derived server-side from `session.user.sub` (`cehv13:progress:<sub>`). Client-supplied student identifiers are ignored.
  - If optional Cloudflare KV (`ETHICAL_PROGRESS_KV`) is not bound, `/api/progress` returns `{ synced: false, reason: 'sync_storage_not_configured' }` while IndexedDB remains active.
