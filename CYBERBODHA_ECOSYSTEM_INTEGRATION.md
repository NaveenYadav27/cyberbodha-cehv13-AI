# Ethical Academy — CyberBodha Ecosystem OIDC & Edge Enforcement Guide

This document covers the CyberBodha shared identity (`auth.cyberbodha.com`) integration for `ethicalacademy.cyberbodha.com` (`cyberbodha-cehv13-AI`). The existing React 19 + Vite 6 application, offline standalone build (`npm run build:standalone`), IndexedDB storage, Module 01 Visual Pilot, and Module 02 curriculum/labs remain completely preserved and independently deployed on Cloudflare Pages.

## 1. Edge Enforcement Architecture

```mermaid
flowchart TD
    B["Student Browser"] --> Edge["Cloudflare Pages Functions\nfunctions/_middleware.ts"]
    Edge -->|"Public auth paths:\n/auth/login, /auth/callback, /auth/logout"| AuthFn["OIDC PKCE Handlers\n(Host-Only HttpOnly Cookies)"]
    AuthFn <-->|"Auth Code + PKCE (S256)\nES256 JWKS"| AuthSvc["auth.cyberbodha.com"]
    Edge -->|"Protected HTML / Assets / APIs"| Check{"Valid OIDC Session?\n+ Live CEHv13 AI Entitlement?"}
    Check <-->|"POST /api/v1/entitlements/verify\n(X-Service-Key)"| AuthSvc
    Check -->|"No Session"| Gate401["HTTP 401\nSign-In Gate (No App Served)"]
    Check -->|"Not Enrolled / Expired / Revoked"| Gate403["HTTP 403\nAccess Denied Gate (No App Served)"]
    Check -->|"Active CEHv13 AI Entitlement"| App["Serve Protected App + Mint Bounded Offline Lease"]
    App <-->|"Offline-First"| IDB[("Browser IndexedDB")]
    App <-->|"Online Sync (Scoped by session.user.sub)"| Sync["GET/PUT /api/progress\n(Optional KV: ETHICAL_PROGRESS_KV)"]
```

## 2. Environment Variables (Cloudflare Pages Preview & Production)

> **Deployment Safety:** Do not modify production Cloudflare Pages variables, secrets, DNS, or custom domains without explicit approval. Configure and test on a preview branch deployment first.

| Variable | Scope | Type | Purpose |
| :--- | :--- | :--- | :--- |
| `AUTH_ISSUER_URL` | Pages Runtime | Plain Var | `https://auth.cyberbodha.com` (or preview Worker URL) |
| `AUTH_CLIENT_ID` | Pages Runtime | Plain Var | `ethicalacademy` |
| `AUTH_CLIENT_SECRET` | Pages Secret | Secret | Confidential OIDC client secret registered in `cyberbodha-auth` |
| `AUTH_SESSION_SECRET` | Pages Secret | Secret | 32+ byte random secret for AES-256-GCM cookies & offline lease HMAC |
| `AUTH_SERVICE_KEY` | Pages Secret | Secret | Service key matching `SERVICE_API_KEYS` (`ethicalacademy:<key>`) in `cyberbodha-auth` |
| `OFFLINE_LEASE_MAX_HOURS` | Pages Runtime | Plain Var | Optional max offline lease window in hours (default `24`, capped at `72`) |
| `ETHICAL_PROGRESS_KV` | Pages Binding | Optional KV | Free-tier Cloudflare KV namespace for online progress sync |
| `VITE_CYBERBODHA_HOME_URL` | Build Var (Optional) | Public | Override `https://cyberbodha.com` in preview environments |
| `VITE_SOC_ACADEMY_URL` | Build Var (Optional) | Public | Override `https://socacademy.cyberbodha.com` in preview environments |

## 3. Build, Independent Preview Deployment & Rollback

```bash
# 1. Standard Cloudflare Pages build (dist/ + functions/)
npm run build

# 2. Offline classroom standalone single-file build (dist-standalone/index.html)
npm run build:standalone

# 3. Run automated edge auth, entitlement, offline lease & IndexedDB tests
npm test

# 4. Preview deployment (never production main without explicit approval)
npx wrangler pages deploy dist --project-name=cyberbodha-ethical-academy --branch=feat-ecosystem-oidc
```

**Rollback:** Roll back the `cyberbodha-ethical-academy` Cloudflare Pages project independently in Cloudflare Dashboard → Pages → Deployments, or redeploy the previous `main` commit. Neither `cyberbodha.com` nor `socacademy.cyberbodha.com` is affected.
