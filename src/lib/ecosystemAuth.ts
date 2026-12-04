/**
 * CyberBodha Ethical Academy — Online Auth Status, Build-Pinned ES256 Offline Lease
 * Verification (with Controlled Key Rotation), and Progress Synchronization Client.
 *
 * Security invariants:
 * - Offline leases are signed server-side using ES256 (ECDSA P-256 + SHA-256) with
 *   `OFFLINE_LEASE_SIGNING_PRIVATE_JWK`. The private key NEVER reaches the browser.
 * - TRUST ANCHOR: The client NEVER trusts a public JWK read from `localStorage`.
 *   Offline leases are verified EXCLUSIVELY against build-pinned trusted ES256 public keys
 *   (`VITE_OFFLINE_LEASE_PUBLIC_JWKS` / `VITE_OFFLINE_LEASE_PUBLIC_JWK`, optionally filtered
 *   by `VITE_OFFLINE_LEASE_ALLOWED_KIDS` for controlled key rotation).
 * - If an attacker replaces both the stored lease and any localStorage key entries with
 *   attacker-generated values, offline verification FAILS CLOSED.
 * - If no trusted public keyset is configured in the build, offline lease verification
 *   FAILS CLOSED (`missing_trusted_public_keys`).
 * - Immediate server-side revocation is impossible while a browser is fully disconnected;
 *   revocation is enforced immediately on the next online request or sync.
 */

export const CEHV13_REQUIRED_COURSE = 'ceh-v13-ai-ethical-hacking' as const;
export const OFFLINE_LEASE_AUDIENCE = 'cyberbodha-cehv13-offline' as const;

export type EthicalAuthMode =
  | 'standalone_offline'
  | 'online_authorized'
  | 'offline_leased'
  | 'offline_lease_expired'
  | 'online_denied';

export interface PublicEcJwk extends JsonWebKey {
  kty: 'EC';
  crv: 'P-256';
  x: string;
  y: string;
  kid: string;
  alg: 'ES256';
  use: 'sig';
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

export type OfflineLeaseRejectReason =
  | 'no_lease'
  | 'missing_trusted_public_keys'
  | 'invalid_public_key'
  | 'unknown_kid'
  | 'malformed_lease'
  | 'invalid_header'
  | 'invalid_signature'
  | 'invalid_audience'
  | 'invalid_subject'
  | 'wrong_course'
  | 'invalid_timestamps'
  | 'lease_expired'
  | 'enrollment_expired'
  | 'invalid_entitlement_version';

export type OfflineLeaseVerificationResult =
  | { valid: true; reason: 'valid_lease'; claims: OfflineLeaseClaims; kid: string }
  | { valid: false; reason: OfflineLeaseRejectReason; claims?: OfflineLeaseClaims };

export interface EthicalSessionInfo {
  mode: EthicalAuthMode;
  onlineProtectedMode: boolean;
  authenticated: boolean;
  authorized: boolean;
  reason: string;
  user: {
    sub: string;
    email: string;
    name: string;
    roles: string[];
  } | null;
  lease: OfflineLeaseClaims | null;
}

export interface ProbeEthicalSessionOptions {
  /**
   * Optional explicit trusted ES256 public keyset (e.g. for deterministic unit tests).
   * In production browser builds, omit this so the build-pinned `VITE_OFFLINE_LEASE_PUBLIC_JWKS`
   * / `VITE_OFFLINE_LEASE_PUBLIC_JWK` trust anchor is used exclusively.
   * NEVER populate this from localStorage.
   */
  trustedPublicKeys?: PublicEcJwk[];
}

const LEASE_TOKEN_STORAGE_KEY = 'cb_ceh_offline_lease_token_v2';
// Legacy untrusted keys actively scrubbed so attacker-written entries are never retained or read
const LEGACY_UNTRUSTED_PUBJWK_KEY = 'cb_ceh_offline_lease_pubjwk_v2';
const LEGACY_HMAC_LEASE_KEY = 'cyberbodha_cehv13_offline_lease_v1';

function base64UrlDecode(input: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]+$/.test(input)) {
    throw new Error('Invalid base64url characters');
  }
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (input.length % 4)) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

export function sanitizePublicEcJwk(raw: unknown): PublicEcJwk | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  // Never accept a JWK carrying private key material (`d`) in the browser
  if ('d' in obj && obj.d !== undefined) return null;
  if (
    obj.kty !== 'EC' ||
    obj.crv !== 'P-256' ||
    typeof obj.x !== 'string' ||
    obj.x.length === 0 ||
    typeof obj.y !== 'string' ||
    obj.y.length === 0 ||
    typeof obj.kid !== 'string' ||
    obj.kid.length === 0
  ) {
    return null;
  }
  return {
    kty: 'EC',
    crv: 'P-256',
    x: obj.x,
    y: obj.y,
    kid: obj.kid,
    alg: 'ES256',
    use: 'sig',
  };
}

/**
 * Parses the build-pinned trusted ES256 public keyset from compile-time Vite env vars.
 * Supports controlled key rotation via `VITE_OFFLINE_LEASE_PUBLIC_JWKS` (JSON array or
 * `{ keys: [...] }` JWKS) and optional `VITE_OFFLINE_LEASE_ALLOWED_KIDS` CSV allowlist.
 * NEVER reads keys from `localStorage`.
 */
export function parseTrustedOfflineLeasePublicKeys(env?: Record<string, string | undefined>): PublicEcJwk[] {
  const sourceEnv =
    env ?? (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const allowedKidsRaw = sourceEnv.VITE_OFFLINE_LEASE_ALLOWED_KIDS?.trim();
  const allowedKids = allowedKidsRaw
    ? new Set(
        allowedKidsRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      )
    : null;

  const candidates: unknown[] = [];

  const multiRaw = sourceEnv.VITE_OFFLINE_LEASE_PUBLIC_JWKS?.trim();
  if (multiRaw) {
    try {
      const parsed = JSON.parse(multiRaw) as unknown;
      if (Array.isArray(parsed)) {
        candidates.push(...parsed);
      } else if (
        parsed &&
        typeof parsed === 'object' &&
        Array.isArray((parsed as { keys?: unknown[] }).keys)
      ) {
        candidates.push(...(parsed as { keys: unknown[] }).keys);
      }
    } catch {
      // Ignore malformed build var; fail closed if no valid trusted keys remain
    }
  }

  const singleRaw = sourceEnv.VITE_OFFLINE_LEASE_PUBLIC_JWK?.trim();
  if (singleRaw) {
    try {
      candidates.push(JSON.parse(singleRaw));
    } catch {
      // Ignore malformed build var
    }
  }

  const out: PublicEcJwk[] = [];
  const seenKids = new Set<string>();
  for (const item of candidates) {
    const clean = sanitizePublicEcJwk(item);
    if (!clean) continue;
    if (allowedKids && !allowedKids.has(clean.kid)) continue;
    if (seenKids.has(clean.kid)) continue;
    seenKids.add(clean.kid);
    out.push(clean);
  }
  return out;
}

export function getPinnedOfflineLeasePublicKeys(): PublicEcJwk[] {
  return parseTrustedOfflineLeasePublicKeys();
}

export function isStandaloneOfflineRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.location.protocol === 'file:') return true;
  return Boolean((window as unknown as Record<string, unknown>).__CYBERBODHA_STANDALONE__);
}

/**
 * Loads ONLY the stored offline lease token from localStorage.
 * Public verification keys are NEVER loaded from localStorage.
 */
export function loadStoredOfflineLeaseToken(): string | null {
  try {
    const token = localStorage.getItem(LEASE_TOKEN_STORAGE_KEY);
    return token && token.trim().length > 0 ? token.trim() : null;
  } catch {
    return null;
  }
}

/**
 * Persists ONLY the signed offline lease token (never a public key) and scrubs any
 * legacy untrusted localStorage key entries. Does NOT touch IndexedDB or student progress.
 */
export function saveStoredOfflineLeaseToken(token: string | null): void {
  try {
    localStorage.removeItem(LEGACY_HMAC_LEASE_KEY);
    localStorage.removeItem(LEGACY_UNTRUSTED_PUBJWK_KEY);
    if (token && token.trim().length > 0) {
      localStorage.setItem(LEASE_TOKEN_STORAGE_KEY, token.trim());
    } else {
      localStorage.removeItem(LEASE_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStoredOfflineLeaseToken(): void {
  saveStoredOfflineLeaseToken(null);
}

/**
 * Cryptographically verifies an ES256 signed offline lease token exclusively against
 * a trusted public keyset (supporting controlled key rotation via `kid`).
 *
 * Rejects:
 * - missing/empty trusted keyset (`missing_trusted_public_keys`)
 * - invalid or private-key-bearing JWKs (`invalid_public_key`)
 * - unknown/untrusted `kid` (`unknown_kid`)
 * - forged signatures or modified payload/expiry/courses (`invalid_signature`)
 * - wrong course, wrong audience, malformed tokens, expired lease, expired enrollment,
 *   future `iat`, or invalid `entitlement_version`.
 */
export async function verifyOfflineLeaseToken(
  token: string | null | undefined,
  trustedPublicKeys: PublicEcJwk | PublicEcJwk[] | null | undefined,
  requiredCourse: string = CEHV13_REQUIRED_COURSE,
  nowMs: number = Date.now()
): Promise<OfflineLeaseVerificationResult> {
  if (!token || typeof token !== 'string' || token.trim().length === 0) {
    return { valid: false, reason: 'no_lease' };
  }

  const rawKeyList = Array.isArray(trustedPublicKeys)
    ? trustedPublicKeys
    : trustedPublicKeys
      ? [trustedPublicKeys]
      : [];

  if (rawKeyList.length === 0) {
    return { valid: false, reason: 'missing_trusted_public_keys' };
  }

  const trustedByKid = new Map<string, PublicEcJwk>();
  for (const rawKey of rawKeyList) {
    const clean = sanitizePublicEcJwk(rawKey);
    if (!clean) {
      return { valid: false, reason: 'invalid_public_key' };
    }
    if (!trustedByKid.has(clean.kid)) {
      trustedByKid.set(clean.kid, clean);
    }
  }

  const parts = token.trim().split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    return { valid: false, reason: 'malformed_lease' };
  }

  const [headerSeg, payloadSeg, sigSeg] = parts;
  let header: { alg?: string; typ?: string; kid?: string };
  let payload: Partial<OfflineLeaseClaims>;
  let sigBytes: Uint8Array<ArrayBuffer>;

  try {
    header = JSON.parse(new TextDecoder().decode(base64UrlDecode(headerSeg))) as {
      alg?: string;
      typ?: string;
      kid?: string;
    };
    payload = JSON.parse(
      new TextDecoder().decode(base64UrlDecode(payloadSeg))
    ) as Partial<OfflineLeaseClaims>;
    sigBytes = base64UrlDecode(sigSeg);
  } catch {
    return { valid: false, reason: 'malformed_lease' };
  }

  if (
    header.alg !== 'ES256' ||
    header.typ !== 'cb-offline-lease+jwt' ||
    typeof header.kid !== 'string' ||
    header.kid.length === 0
  ) {
    return { valid: false, reason: 'invalid_header' };
  }

  const trustedJwk = trustedByKid.get(header.kid);
  if (!trustedJwk) {
    return { valid: false, reason: 'unknown_kid' };
  }

  try {
    const verifyKey = await crypto.subtle.importKey(
      'jwk',
      trustedJwk,
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    );
    const sigValid = await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      verifyKey,
      sigBytes,
      new TextEncoder().encode(`${headerSeg}.${payloadSeg}`)
    );
    if (!sigValid) {
      return { valid: false, reason: 'invalid_signature' };
    }
  } catch {
    return { valid: false, reason: 'invalid_signature' };
  }

  if (payload.aud !== OFFLINE_LEASE_AUDIENCE) {
    return { valid: false, reason: 'invalid_audience' };
  }
  if (typeof payload.sub !== 'string' || payload.sub.trim().length === 0) {
    return { valid: false, reason: 'invalid_subject' };
  }
  if (
    !Array.isArray(payload.course_slugs) ||
    !payload.course_slugs.every((c) => typeof c === 'string') ||
    !payload.course_slugs.includes(requiredCourse)
  ) {
    return { valid: false, reason: 'wrong_course' };
  }
  if (
    typeof payload.entitlement_version !== 'number' ||
    !Number.isInteger(payload.entitlement_version) ||
    payload.entitlement_version < 1
  ) {
    return { valid: false, reason: 'invalid_entitlement_version' };
  }

  const nowSec = Math.floor(nowMs / 1000);
  if (
    typeof payload.iat !== 'number' ||
    !Number.isFinite(payload.iat) ||
    typeof payload.exp !== 'number' ||
    !Number.isFinite(payload.exp) ||
    payload.iat > nowSec + 60 ||
    payload.exp < payload.iat
  ) {
    return { valid: false, reason: 'invalid_timestamps' };
  }

  const enrollExp = payload.enrollment_exp ?? null;
  if (enrollExp !== null && (typeof enrollExp !== 'number' || !Number.isFinite(enrollExp))) {
    return { valid: false, reason: 'invalid_timestamps' };
  }

  const claims: OfflineLeaseClaims = {
    iss: typeof payload.iss === 'string' ? payload.iss : '',
    aud: OFFLINE_LEASE_AUDIENCE,
    sub: payload.sub,
    email: typeof payload.email === 'string' ? payload.email : '',
    course_slugs: payload.course_slugs,
    iat: payload.iat,
    exp: payload.exp,
    enrollment_exp: enrollExp,
    entitlement_version: payload.entitlement_version,
  };

  if (enrollExp !== null) {
    if (enrollExp <= nowSec) {
      return { valid: false, reason: 'enrollment_expired', claims };
    }
    if (payload.exp > enrollExp) {
      return { valid: false, reason: 'invalid_timestamps', claims };
    }
  }

  if (payload.exp <= nowSec) {
    return { valid: false, reason: 'lease_expired', claims };
  }

  return { valid: true, reason: 'valid_lease', claims, kid: trustedJwk.kid };
}

export async function probeEthicalSession(
  fetcher: typeof fetch = fetch,
  options?: ProbeEthicalSessionOptions
): Promise<EthicalSessionInfo> {
  if (isStandaloneOfflineRuntime()) {
    return {
      mode: 'standalone_offline',
      onlineProtectedMode: false,
      authenticated: false,
      authorized: true,
      reason: 'standalone_classroom_build',
      user: null,
      lease: null,
    };
  }

  // Trusted ES256 public keys come EXCLUSIVELY from the build-pinned trust anchor
  // (or explicit test option) — NEVER from localStorage.
  const trustedKeys = options?.trustedPublicKeys ?? getPinnedOfflineLeasePublicKeys();

  try {
    const res = await fetcher('/api/auth/session', {
      credentials: 'same-origin',
      cache: 'no-store',
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      onlineProtectedMode?: boolean;
      authenticated?: boolean;
      authorized?: boolean;
      reason?: string;
      user?: EthicalSessionInfo['user'];
      offlineLeaseToken?: string | null;
      offlineLease?: OfflineLeaseClaims | null;
    };

    if (!data.onlineProtectedMode) {
      return {
        mode: 'standalone_offline',
        onlineProtectedMode: false,
        authenticated: false,
        authorized: true,
        reason: data.reason || 'unconfigured_local_dev',
        user: null,
        lease: null,
      };
    }

    if (data.authenticated && data.authorized) {
      let verifiedClaims: OfflineLeaseClaims | null = null;
      if (data.offlineLeaseToken && trustedKeys.length > 0) {
        const verified = await verifyOfflineLeaseToken(
          data.offlineLeaseToken,
          trustedKeys,
          CEHV13_REQUIRED_COURSE
        );
        if (verified.valid) {
          verifiedClaims = verified.claims;
          saveStoredOfflineLeaseToken(data.offlineLeaseToken);
        } else {
          clearStoredOfflineLeaseToken();
        }
      } else {
        clearStoredOfflineLeaseToken();
      }

      return {
        mode: 'online_authorized',
        onlineProtectedMode: true,
        authenticated: true,
        authorized: true,
        reason: data.reason || 'active',
        user: data.user ?? null,
        lease: verifiedClaims,
      };
    }

    // Online denial (revoked / expired / not_enrolled / unauthenticated):
    // immediately purge cached offline lease token (never touches IndexedDB student progress)
    clearStoredOfflineLeaseToken();
    return {
      mode: 'online_denied',
      onlineProtectedMode: true,
      authenticated: Boolean(data.authenticated),
      authorized: false,
      reason: data.reason || 'denied',
      user: data.user ?? null,
      lease: null,
    };
  } catch {
    // Network unreachable: verify stored offline lease token strictly against build-pinned trusted keys
    const storedToken = loadStoredOfflineLeaseToken();
    if (!storedToken) {
      return {
        mode: 'standalone_offline',
        onlineProtectedMode: false,
        authenticated: false,
        authorized: true,
        reason: 'offline_unconfigured',
        user: null,
        lease: null,
      };
    }

    const check = await verifyOfflineLeaseToken(
      storedToken,
      trustedKeys,
      CEHV13_REQUIRED_COURSE
    );
    if (check.valid) {
      return {
        mode: 'offline_leased',
        onlineProtectedMode: true,
        authenticated: true,
        authorized: true,
        reason: 'offline_bounded_lease_active',
        user: {
          sub: check.claims.sub,
          email: check.claims.email,
          name: check.claims.email,
          roles: ['student'],
        },
        lease: check.claims,
      };
    }

    return {
      mode: 'offline_lease_expired',
      onlineProtectedMode: true,
      authenticated: false,
      authorized: false,
      reason: check.reason,
      user: null,
      lease: check.claims ?? null,
    };
  }
}

export async function syncProgressOnline(
  stateSnapshot: unknown,
  fetcher: typeof fetch = fetch
): Promise<{ ok: boolean; synced: boolean; reason?: string; updatedAt?: string }> {
  try {
    const res = await fetcher('/api/progress', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ state: stateSnapshot }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      synced?: boolean;
      reason?: string;
      updatedAt?: string;
      error?: string;
    };
    if (!res.ok) {
      return { ok: false, synced: false, reason: data.reason || data.error || `http_${res.status}` };
    }
    return { ok: true, synced: Boolean(data.synced), reason: data.reason, updatedAt: data.updatedAt };
  } catch {
    return { ok: false, synced: false, reason: 'offline_queued_in_indexeddb' };
  }
}
