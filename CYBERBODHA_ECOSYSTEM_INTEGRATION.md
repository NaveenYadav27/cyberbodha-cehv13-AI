# Ethical Academy — CyberBodha Ecosystem OIDC & Edge Enforcement Guide

This document covers the CyberBodha shared identity (`auth.cyberbodha.com`) integration for `ethicalacademy.cyberbodha.com` (`cyberbodha-cehv13-AI`). The existing React 19 + Vite 6 application, offline standalone build (`npm run build:standalone`), IndexedDB storage, Module 01 Visual Pilot, and Module 02 curriculum/labs remain completely preserved and independently deployed on Cloudflare Pages.

## 1. Edge Enforcement Architecture

```mermaid
flowchart TD
    B["Student Browser"] --> Edge["Cloudflare Pages Functions\nfunctions/_middleware.ts"]
    Edge -->|"Public auth paths:\n/auth/login, /auth/callback, /auth/logout, /api/auth/lease-key"| AuthFn["OIDC PKCE & Public JWK Handlers\n(Host-Only HttpOnly Cookies)"]
    AuthFn <-->|"Auth Code + PKCE (S256)\nES256 JWKS (aud=ethicalacademy)"| AuthSvc["auth.cyberbodha.com"]
    Edge -->|"Protected HTML / Assets / APIs"| Check{"Valid OIDC Session?\n+ Live ceh-v13-ai-ethical-hacking Entitlement?"}
    Check <-->|"POST /api/v1/entitlements/verify\ncourse_slug=ceh-v13-ai-ethical-hacking"| AuthSvc
    Check -->|"No Session / Wrong Audience"| Gate401["HTTP 401\nSign-In Gate (No App Served)"]
    Check -->|"VAPT-Only / SOC-Only / Expired / Revoked"| Gate403["HTTP 403\nAccess Denied Gate (No App Served)"]
    Check -->|"Active CEHv13 AI Entitlement"| App["Serve Protected App + Mint ES256 Offline Lease"]
    App <-->|"Offline-First + Web Crypto ES256 Verification"| IDB[("Browser IndexedDB")]
    App <-->|"Online Sync (Scoped by session.user.sub)"| Sync["GET/PUT /api/progress\n(Optional KV: ETHICAL_PROGRESS_KV)"]
```

## 2. Exact Course Isolation

- **Required entitlement slug:** `ceh-v13-ai-ethical-hacking` ONLY.
- **`vapt-professional` separation:** VAPT is tracked as a completely separate course entitlement. A student enrolled only in `vapt-professional` receives **HTTP 403 Forbidden** from Ethical Academy CEH v13 AI (both HTML routes and `/api/progress`) and is never issued a CEH v13 AI offline lease.
- **Audience isolation:** Access tokens must carry `aud: "ethicalacademy"`, `token_use: "access"`, valid `iss`, `alg: "ES256"`, `kid`, `exp`, and `sub`. Tokens issued to `socacademy` or `cyberbodha-website` (and ID tokens presented as Bearer tokens) are rejected with **HTTP 401**.

## 3. Environment Variables (Cloudflare Pages Preview & Production)

> **Deployment Safety:** Do not modify production Cloudflare Pages variables, secrets, DNS, or custom domains without explicit approval. Configure and test on a preview branch deployment first.

| Variable | Scope | Type | Purpose |
| :--- | :--- | :--- | :--- |
| `AUTH_ISSUER_URL` | Pages Runtime | Plain Var | `https://auth.cyberbodha.com` (or preview Worker URL) |
| `AUTH_CLIENT_ID` | Pages Runtime | Plain Var | `ethicalacademy` |
| `AUTH_CLIENT_SECRET` | Pages Secret | Secret | Confidential OIDC client secret registered in `cyberbodha-auth` |
| `AUTH_SESSION_SECRET` | Pages Secret | Secret | 32+ byte random secret for AES-256-GCM host-only cookies |
| `AUTH_SERVICE_KEY` | Pages Secret | Secret | Service key matching `SERVICE_API_KEYS` (`ethicalacademy:<key>`) in `cyberbodha-auth` |
| `OFFLINE_LEASE_SIGNING_PRIVATE_JWK` | Pages Secret | Secret | Server-only ECDSA P-256 private JWK (`npm run keygen:lease`) for signing ES256 offline leases |
| `OFFLINE_LEASE_PREVIOUS_PUBLIC_JWKS` | Pages Runtime | Optional Plain Var | JSON array of rotated-overlap public ES256 JWKs served by `/api/auth/lease-key` during key rotation |
| `OFFLINE_LEASE_MAX_HOURS` | Pages Runtime | Plain Var | Optional max offline lease window in hours (default `24`, capped at `72`) |
| `ETHICAL_PROGRESS_KV` | Pages Binding | Optional KV | Free-tier Cloudflare KV namespace for online progress sync |
| `VITE_OFFLINE_LEASE_PUBLIC_JWKS` | Build Var (Required for Offline Leases) | Public | Build-pinned JSON array of trusted ES256 public JWKs (supports rotation; never contains `d`; client never trusts `localStorage` keys) |
| `VITE_OFFLINE_LEASE_ALLOWED_KIDS` | Build Var (Optional) | Public | Comma-separated allowlist of active `kid` values for controlled key rotation |
| `VITE_CYBERBODHA_HOME_URL` | Build Var (Optional) | Public | Override `https://cyberbodha.com` in preview environments |
| `VITE_SOC_ACADEMY_URL` | Build Var (Optional) | Public | Override `https://socacademy.cyberbodha.com` in preview environments |

## 4. Build, Key Generation, Independent Preview Deployment & Rollback

```bash
# 0. Generate an ES256 offline lease signing keypair (store private JWK in Pages Secrets, public JWK in VITE_OFFLINE_LEASE_PUBLIC_JWK)
npm run keygen:lease

# 1. Standard Cloudflare Pages build (dist/ + functions/)
npm run build

# 2. Offline classroom standalone single-file build (dist-standalone/index.html)
npm run build:standalone

# 3. Run automated edge auth, entitlement, ES256 offline lease & IndexedDB tests
npm test

# 4. Preview deployment (never production main without explicit approval)
npx wrangler pages deploy dist --project-name=cyberbodha-ethical-academy --branch=feat-ecosystem-oidc
```

**Rollback:** Roll back the `cyberbodha-ethical-academy` Cloudflare Pages project independently in Cloudflare Dashboard → Pages → Deployments, or redeploy the previous `main` commit. Neither `cyberbodha.com` nor `socacademy.cyberbodha.com` is affected.
