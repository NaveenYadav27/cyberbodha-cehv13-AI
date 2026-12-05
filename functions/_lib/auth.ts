/**
 * Cloudflare Pages Functions edge authentication & CEH v13 AI entitlement module
 * for ethicalacademy.cyberbodha.com (`cyberbodha-cehv13-AI`).
 *
 * Security invariants:
 * - OIDC Authorization Code + mandatory PKCE (S256), state, and nonce.
 * - Asymmetric ES256 JWT cryptographic verification against auth.cyberbodha.com JWKS
 *   (validates iss, aud, alg, kid, exp, sub, and token_use).
 * - Strictly host-only AES-256-GCM sealed HttpOnly cookies (NO Domain=.cyberbodha.com).
 * - Exact single-course authorization: requires `ceh-v13-ai-ethical-hacking` ONLY.
 *   `vapt-professional` is kept strictly separate and NEVER authorizes CEH v13 AI.
 * - Client-verifiable asymmetric ES256 bounded offline leases signed server-side with
 *   OFFLINE_LEASE_SIGNING_PRIVATE_JWK (private key never leaves server; public JWK exposed
 *   for offline browser verification).
 */

export const CEHV13_REQUIRED_COURSE = 'ceh-v13-ai-ethical-hacking' as const;
export const OFFLINE_LEASE_AUDIENCE = 'cyberbodha-cehv13-offline' as const;

export interface EthicalKvLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

export interface EthicalPagesEnv {
  AUTH_ISSUER_URL?: string;
  AUTH_CLIENT_ID?: string;
  AUTH_CLIENT_SECRET?: string;
  AUTH_SESSION_SECRET?: string;
  AUTH_SERVICE_KEY?: string;
  /** ECDSA P-256 private JWK used exclusively server-side to sign offline leases */
  OFFLINE_LEASE_SIGNING_PRIVATE_JWK?: string;
  /** Optional JSON array of previously rotated ES256 public JWKs kept during key rotation overlap */
  OFFLINE_LEASE_PREVIOUS_PUBLIC_JWKS?: string;
  /** Optional max offline lease duration in hours (default 24, max 72) */
  OFFLINE_LEASE_MAX_HOURS?: string;
  /** Optional Cloudflare KV namespace for online student progress sync */
  ETHICAL_PROGRESS_KV?: EthicalKvLike;
  /** Explicit opt-in ONLY for localhost dev without OIDC; ignored on non-localhost hosts */
  ALLOW_UNCONFIGURED_LOCAL_DEV?: string;
}

export interface SealedEthicalSession {
  access_token: string;
  refresh_token?: string;
  expires_at: number;
  user: {
    sub: string;
    email: string;
    name: string;
    roles: string[];
    entitlement_version?: number;
  };
}

export interface OidcTxState {
  state: string;
  nonce: string;
  code_verifier: string;
  return_to: string;
  created_at: number;
}

export interface LiveEntitlementResult {
  authorized: boolean;
  reason: string;
  course_slug?: string;
  active_courses: string[];
  expires_at?: string | null;
  revoked_at?: string | null;
  revoked_reason?: string | null;
  bypass_role?: string;
  entitlement_version?: number;
}

export interface PublicEcJwk extends JsonWebKey {
  kty: 'EC';
  crv: 'P-256';
  x: string;
  y: string;
  kid: string;
  alg: 'ES256';
  use: 'sig';
}

interface PrivateEcJwk extends PublicEcJwk {
  d: string;
}

export interface OfflineLeaseClaims {
  iss: string;
  aud: typeof OFFLINE_LEASE_AUDIENCE;
  sub: string;
  email: string;
  course_slugs: string[];
  iat: number;
  exp: number;
  enrollment_exp: number | null;
  entitlement_version: number;
}

export interface SignedOfflineLeaseBundle {
  token: string;
  publicJwk: PublicEcJwk;
  claims: OfflineLeaseClaims;
}

interface PublicJwk extends JsonWebKey {
  kid: string;
  kty: string;
  crv?: string;
  x?: string;
  y?: string;
}

const jwksCache = new Map<string, { fetchedAt: number; keys: PublicJwk[] }>();
const JWKS_TTL_MS = 5 * 60 * 1000;

let cachedLeaseKey: { raw: string; kid: string; privateKey: CryptoKey; publicJwk: PublicEcJwk } | null = null;

export function clearEthicalJwksCache(): void {
  jwksCache.clear();
  cachedLeaseKey = null;
}

export function resolveEthicalAuthConfig(env: EthicalPagesEnv) {
  const issuerUrl = (env.AUTH_ISSUER_URL || '').trim().replace(/\/+$/, '');
  const clientId = (env.AUTH_CLIENT_ID || 'ethicalacademy').trim();
  const clientSecret = (env.AUTH_CLIENT_SECRET || '').trim();
  const sessionSecret = (env.AUTH_SESSION_SECRET || '').trim();
  const serviceKey = (env.AUTH_SERVICE_KEY || '').trim();
  const maxLeaseHours = Math.min(Math.max(Number(env.OFFLINE_LEASE_MAX_HOURS || '24') || 24, 1), 72);

  return {
    configured: Boolean(issuerUrl && clientSecret && sessionSecret && serviceKey),
    issuerUrl,
    clientId,
    clientSecret,
    sessionSecret,
    serviceKey,
    maxLeaseHours,
  };
}

export function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function base64UrlDecode(input: string): Uint8Array<ArrayBuffer> {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (input.length % 4)) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

export function randomToken(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

export async function sha256Base64Url(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return base64UrlEncode(new Uint8Array(digest));
}

export function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const aBytes = enc.encode(a);
  const bBytes = enc.encode(b);
  const maxLen = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < maxLen; i++) diff |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
  return diff === 0;
}

export function isHttpsUrl(request: Request): boolean {
  return new URL(request.url).protocol === 'https:';
}

export function sessionCookieName(request: Request): string {
  return isHttpsUrl(request) ? '__Host-cb_eth_session' : 'cb_eth_session';
}

export function txCookieName(request: Request): string {
  return isHttpsUrl(request) ? '__Host-cb_eth_oidc_tx' : 'cb_eth_oidc_tx';
}

export function buildHostOnlyCookie(
  request: Request,
  name: string,
  value: string,
  maxAgeSeconds: number
): string {
  // Strictly host-only cookie (NO Domain= attribute)
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
  ];
  if (isHttpsUrl(request)) parts.push('Secure');
  return parts.join('; ');
}

export function parseCookies(request: Request): Record<string, string> {
  const header = request.headers.get('cookie') || '';
  const out: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

export function sanitizeReturnTo(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/';
  return raw;
}

async function deriveAesKey(secret: string): Promise<CryptoKey> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret));
  return crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function sealJson<T>(data: T, secret: string): Promise<string> {
  const key = await deriveAesKey(secret);
  const iv = new Uint8Array(12);
  crypto.getRandomValues(iv);
  const plaintext = new TextEncoder().encode(JSON.stringify(data));
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext);
  return `${base64UrlEncode(iv)}.${base64UrlEncode(new Uint8Array(ciphertext))}`;
}

export async function unsealJson<T>(token: string, secret: string): Promise<T | null> {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  try {
    const iv = base64UrlDecode(parts[0]!);
    const ciphertext = base64UrlDecode(parts[1]!);
    const key = await deriveAesKey(secret);
    const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
    return JSON.parse(new TextDecoder().decode(plaintext)) as T;
  } catch {
    return null;
  }
}

async function fetchJwks(issuerUrl: string, fetcher: typeof fetch, forceRefresh = false): Promise<PublicJwk[]> {
  const cached = jwksCache.get(issuerUrl);
  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < JWKS_TTL_MS) {
    return cached.keys;
  }
  const res = await fetcher(`${issuerUrl}/.well-known/jwks.json`, {
    headers: { accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`JWKS fetch failed (${res.status})`);
  const body = (await res.json()) as { keys?: PublicJwk[] };
  const keys = Array.isArray(body.keys) ? body.keys : [];
  jwksCache.set(issuerUrl, { fetchedAt: Date.now(), keys });
  return keys;
}

export async function verifyOidcJwt(
  jwtToken: string,
  issuerUrl: string,
  expectedAud: string,
  expectedTokenUse: 'access' | 'id' = 'access',
  fetcher: typeof fetch = fetch
): Promise<Record<string, unknown> | null> {
  if (!issuerUrl || !expectedAud) return null;
  const segments = jwtToken.split('.');
  if (segments.length !== 3) return null;
  const [headerSeg, payloadSeg, sigSeg] = segments as [string, string, string];

  let header: { alg?: string; kid?: string };
  let payload: Record<string, unknown>;
  try {
    const dec = new TextDecoder();
    header = JSON.parse(dec.decode(base64UrlDecode(headerSeg))) as { alg?: string; kid?: string };
    payload = JSON.parse(dec.decode(base64UrlDecode(payloadSeg))) as Record<string, unknown>;
  } catch {
    return null;
  }

  if (header.alg !== 'ES256' || !header.kid) return null;

  let keys: PublicJwk[];
  try {
    keys = await fetchJwks(issuerUrl, fetcher, false);
  } catch {
    return null;
  }
  let matched = keys.find((k) => k.kid === header.kid);
  if (!matched) {
    try {
      keys = await fetchJwks(issuerUrl, fetcher, true);
      matched = keys.find((k) => k.kid === header.kid);
    } catch {
      return null;
    }
  }
  if (!matched) return null;

  const publicKey = await crypto.subtle.importKey(
    'jwk',
    matched,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['verify']
  );
  const sigValid = await crypto.subtle.verify(
    { name: 'ECDSA', hash: 'SHA-256' },
    publicKey,
    base64UrlDecode(sigSeg),
    new TextEncoder().encode(`${headerSeg}.${payloadSeg}`)
  );
  if (!sigValid) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload['iss'] !== issuerUrl) return null;
  if (payload['aud'] !== expectedAud) return null;
  if (typeof payload['exp'] !== 'number' || payload['exp'] <= nowSec) return null;
  if (typeof payload['sub'] !== 'string' || !payload['sub']) return null;
  if (expectedTokenUse === 'access' && payload['token_use'] !== 'access') return null;
  if (expectedTokenUse === 'id' && payload['token_use'] === 'access') return null;

  return payload;
}

export async function resolveEthicalSession(
  request: Request,
  env: EthicalPagesEnv,
  fetcher: typeof fetch = fetch
): Promise<{
  session: SealedEthicalSession | null;
  refreshedCookie?: string;
  clearedCookie?: string;
}> {
  const cfg = resolveEthicalAuthConfig(env);
  if (!cfg.configured) return { session: null };

  // Support direct Bearer ES256 access tokens (strictly scoped to aud=ethicalacademy & token_use=access)
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    const verified = await verifyOidcJwt(bearer, cfg.issuerUrl, cfg.clientId, 'access', fetcher);
    if (!verified || typeof verified['sub'] !== 'string') {
      return { session: null };
    }
    return {
      session: {
        access_token: bearer,
        expires_at: Number(verified['exp']) * 1000,
        user: {
          sub: verified['sub'],
          email: String(verified['email'] || ''),
          name: String(verified['name'] || ''),
          roles: Array.isArray(verified['roles']) ? (verified['roles'] as string[]) : ['student'],
          entitlement_version:
            typeof verified['entitlement_version'] === 'number'
              ? verified['entitlement_version']
              : undefined,
        },
      },
    };
  }

  const cookies = parseCookies(request);
  const sealed = cookies[sessionCookieName(request)];
  if (!sealed) return { session: null };

  const session = await unsealJson<SealedEthicalSession>(sealed, cfg.sessionSecret);
  if (!session) {
    return {
      session: null,
      clearedCookie: buildHostOnlyCookie(request, sessionCookieName(request), '', 0),
    };
  }

  const verified = await verifyOidcJwt(session.access_token, cfg.issuerUrl, cfg.clientId, 'access', fetcher);
  if (verified) {
    return { session };
  }

  if (!session.refresh_token) {
    return {
      session: null,
      clearedCookie: buildHostOnlyCookie(request, sessionCookieName(request), '', 0),
    };
  }

  const refreshRes = await fetcher(`${cfg.issuerUrl}/oauth/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      refresh_token: session.refresh_token,
    }),
  });

  if (!refreshRes.ok) {
    return {
      session: null,
      clearedCookie: buildHostOnlyCookie(request, sessionCookieName(request), '', 0),
    };
  }

  const tokens = (await refreshRes.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
  };
  const nextClaims = await verifyOidcJwt(tokens.access_token, cfg.issuerUrl, cfg.clientId, 'access', fetcher);
  if (!nextClaims || typeof nextClaims['sub'] !== 'string') {
    return {
      session: null,
      clearedCookie: buildHostOnlyCookie(request, sessionCookieName(request), '', 0),
    };
  }

  const nextSession: SealedEthicalSession = {
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token ?? session.refresh_token,
    expires_at: Date.now() + (tokens.expires_in ?? 600) * 1000,
    user: {
      sub: nextClaims['sub'],
      email: String(nextClaims['email'] || session.user.email),
      name: String(nextClaims['name'] || session.user.name),
      roles: Array.isArray(nextClaims['roles']) ? (nextClaims['roles'] as string[]) : session.user.roles,
      entitlement_version:
        typeof nextClaims['entitlement_version'] === 'number'
          ? nextClaims['entitlement_version']
          : session.user.entitlement_version,
    },
  };

  const nextSealed = await sealJson(nextSession, cfg.sessionSecret);
  return {
    session: nextSession,
    refreshedCookie: buildHostOnlyCookie(request, sessionCookieName(request), nextSealed, 7 * 24 * 3600),
  };
}

/**
 * Strictly requires the exact `ceh-v13-ai-ethical-hacking` entitlement.
 * `vapt-professional` is a separate course and does NOT grant CEH v13 AI access.
 */
export async function verifyCehEntitlementLive(
  subject: string,
  env: EthicalPagesEnv,
  fetcher: typeof fetch = fetch
): Promise<LiveEntitlementResult> {
  const cfg = resolveEthicalAuthConfig(env);
  if (!cfg.configured) {
    return { authorized: false, reason: 'oidc_not_configured', active_courses: [] };
  }

  try {
    const res = await fetcher(`${cfg.issuerUrl}/api/v1/entitlements/verify`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-service-key': cfg.serviceKey,
      },
      body: JSON.stringify({
        subject,
        course_slug: CEHV13_REQUIRED_COURSE,
        allow_admin_bypass: true,
        allow_instructor_bypass: true,
      }),
    });

    if (!res.ok) {
      return { authorized: false, reason: `verify_http_${res.status}`, active_courses: [] };
    }

    const data = (await res.json()) as LiveEntitlementResult;
    const isStaffBypass = data.reason === 'role_bypass' && Boolean(data.bypass_role);
    const activeCourses = Array.isArray(data.active_courses) ? data.active_courses : [];

    // Defense in depth: non-staff authorization MUST include exact `ceh-v13-ai-ethical-hacking`
    const strictlyAuthorized =
      Boolean(data.authorized) &&
      (isStaffBypass || activeCourses.includes(CEHV13_REQUIRED_COURSE));

    return {
      authorized: strictlyAuthorized,
      reason: strictlyAuthorized ? data.reason || 'active' : data.authorized ? 'course_scope_mismatch' : data.reason || 'denied',
      course_slug: CEHV13_REQUIRED_COURSE,
      active_courses: activeCourses,
      expires_at: data.expires_at ?? null,
      revoked_at: data.revoked_at ?? null,
      revoked_reason: data.revoked_reason ?? null,
      bypass_role: data.bypass_role,
      entitlement_version: data.entitlement_version,
    };
  } catch {
    return { authorized: false, reason: 'entitlement_service_unavailable', active_courses: [] };
  }
}

export async function loadOfflineLeaseSigningKey(env: EthicalPagesEnv): Promise<{
  kid: string;
  privateKey: CryptoKey;
  publicJwk: PublicEcJwk;
} | null> {
  const raw = env.OFFLINE_LEASE_SIGNING_PRIVATE_JWK?.trim();
  if (!raw) return null;

  if (cachedLeaseKey && cachedLeaseKey.raw === raw) {
    return {
      kid: cachedLeaseKey.kid,
      privateKey: cachedLeaseKey.privateKey,
      publicJwk: cachedLeaseKey.publicJwk,
    };
  }

  let parsed: Partial<PrivateEcJwk>;
  try {
    parsed = JSON.parse(raw) as Partial<PrivateEcJwk>;
  } catch {
    return null;
  }

  if (parsed.kty !== 'EC' || parsed.crv !== 'P-256' || !parsed.x || !parsed.y || !parsed.d) {
    return null;
  }

  const kid = parsed.kid || 'cb-ceh-lease-es256-1';
  const publicJwk: PublicEcJwk = {
    kty: 'EC',
    crv: 'P-256',
    x: parsed.x,
    y: parsed.y,
    kid,
    alg: 'ES256',
    use: 'sig',
  };
  const privateJwk: PrivateEcJwk = { ...publicJwk, d: parsed.d };

  const privateKey = await crypto.subtle.importKey(
    'jwk',
    privateJwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );

  cachedLeaseKey = { raw, kid, privateKey, publicJwk };
  return { kid, privateKey, publicJwk };
}

/**
 * Returns the server's active public ES256 JWK plus any configured rotation-overlap
 * previous public JWKs (strictly stripping/rejecting private `d` parameters).
 */
export async function loadTrustedOfflineLeasePublicKeys(
  env: EthicalPagesEnv
): Promise<PublicEcJwk[]> {
  const keys: PublicEcJwk[] = [];
  const seenKids = new Set<string>();

  const active = await loadOfflineLeaseSigningKey(env);
  if (active) {
    keys.push(active.publicJwk);
    seenKids.add(active.publicJwk.kid);
  }

  const prevRaw = env.OFFLINE_LEASE_PREVIOUS_PUBLIC_JWKS?.trim();
  if (prevRaw) {
    try {
      const parsed = JSON.parse(prevRaw) as unknown;
      const list = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === 'object' && Array.isArray((parsed as { keys?: unknown[] }).keys)
          ? (parsed as { keys: unknown[] }).keys
          : [];
      for (const item of list) {
        if (!item || typeof item !== 'object') continue;
        const obj = item as Record<string, unknown>;
        if ('d' in obj && obj.d !== undefined) continue;
        if (
          obj.kty === 'EC' &&
          obj.crv === 'P-256' &&
          typeof obj.x === 'string' &&
          typeof obj.y === 'string' &&
          typeof obj.kid === 'string' &&
          obj.kid.length > 0 &&
          !seenKids.has(obj.kid)
        ) {
          seenKids.add(obj.kid);
          keys.push({
            kty: 'EC',
            crv: 'P-256',
            x: obj.x,
            y: obj.y,
            kid: obj.kid,
            alg: 'ES256',
            use: 'sig',
          });
        }
      }
    } catch {
      // Ignore malformed overlap config; active key remains valid
    }
  }

  return keys;
}

/**
 * Mints a client-verifiable ES256 asymmetric signed offline authorization lease.
 * Private key stays exclusively in Cloudflare Pages Secrets; public JWK is exposed
 * to the browser for cryptographic offline verification.
 */
export async function mintBoundedOfflineLease(params: {
  session: SealedEthicalSession;
  entitlement: LiveEntitlementResult;
  env: EthicalPagesEnv;
  issuer?: string;
}): Promise<SignedOfflineLeaseBundle | null> {
  if (!params.entitlement.authorized) return null;

  const keyBundle = await loadOfflineLeaseSigningKey(params.env);
  if (!keyBundle) return null;

  const cfg = resolveEthicalAuthConfig(params.env);
  const nowSec = Math.floor(Date.now() / 1000);
  const maxLeaseExpSec = nowSec + cfg.maxLeaseHours * 3600;
  const enrollExpMs = params.entitlement.expires_at ? Date.parse(params.entitlement.expires_at) : NaN;
  const enrollExpSec = !Number.isNaN(enrollExpMs) ? Math.floor(enrollExpMs / 1000) : null;
  const effectiveExpSec = enrollExpSec !== null ? Math.min(maxLeaseExpSec, enrollExpSec) : maxLeaseExpSec;

  if (effectiveExpSec <= nowSec) return null;

  const claims: OfflineLeaseClaims = {
    iss: params.issuer || 'https://ethicalacademy.cyberbodha.com',
    aud: OFFLINE_LEASE_AUDIENCE,
    sub: params.session.user.sub,
    email: params.session.user.email,
    course_slugs: [CEHV13_REQUIRED_COURSE],
    iat: nowSec,
    exp: effectiveExpSec,
    enrollment_exp: enrollExpSec,
    entitlement_version:
      params.entitlement.entitlement_version ?? params.session.user.entitlement_version ?? 1,
  };

  const enc = new TextEncoder();
  const headerSeg = base64UrlEncode(
    enc.encode(JSON.stringify({ alg: 'ES256', typ: 'cb-offline-lease+jwt', kid: keyBundle.kid }))
  );
  const payloadSeg = base64UrlEncode(enc.encode(JSON.stringify(claims)));
  const signingInput = `${headerSeg}.${payloadSeg}`;

  const sigBuf = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    keyBundle.privateKey,
    enc.encode(signingInput)
  );
  const token = `${signingInput}.${base64UrlEncode(new Uint8Array(sigBuf))}`;

  return {
    token,
    publicJwk: keyBundle.publicJwk,
    claims,
  };
}
