/**
 * CyberBodha Ethical Academy — Online Auth Status, Asymmetric ES256 Offline Lease
 * Verification, and Progress Synchronization Client.
 *
 * Clearly distinguishes all 5 operational states:
 * 1. standalone_offline     — Single-file classroom build (`file://` or unconfigured local dev)
 * 2. online_authorized      — Verified online via Cloudflare Edge + auth.cyberbodha.com
 * 3. offline_leased         — Disconnected with cryptographically verified ES256 offline lease
 * 4. offline_lease_expired  — Disconnected with expired, tampered, wrong-course, or invalid lease
 * 5. online_denied          — Online check returned unauthenticated / expired / revoked / not_enrolled
 *
 * Security notes:
 * - Offline leases are signed server-side using ES256 (ECDSA P-256 + SHA-256) with
 *   `OFFLINE_LEASE_SIGNING_PRIVATE_JWK`. The private key NEVER reaches the browser.
 * - The client verifies signature, `aud`, `sub`, `course_slugs` (exact `ceh-v13-ai-ethical-hacking`),
 *   `iat`, `exp`, `enrollment_exp`, and `entitlement_version` via Web Crypto before trusting
 *   any stored offline lease.
 * - Immediate server-side revocation is impossible while a browser is completely disconnected
 *   from the network; revocation is enforced immediately on the next online request or sync.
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
  | 'missing_public_key'
  | 'invalid_public_key'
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
  | { valid: true; reason: 'valid_lease'; claims: OfflineLeaseClaims }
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

const LEASE_TOKEN_STORAGE_KEY = 'cb_ceh_offline_lease_token_v2';
const LEASE_PUBJWK_STORAGE_KEY = 'cb_ceh_offline_lease_pubjwk_v2';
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

export function getPinnedOfflineLeasePublicJwk(): PublicEcJwk | null {
  const raw = (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_OFFLINE_LEASE_PUBLIC_JWK;
  if (!raw || !raw.trim()) return null;
  try {
    return sanitizePublicEcJwk(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function isStandaloneOfflineRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.location.protocol === 'file:') return true;
  return Boolean((window as unknown as Record<string, unknown>).__CYBERBODHA_STANDALONE__);
}

export function loadStoredOfflineLeaseBundle(): {
  token: string | null;
  publicJwk: PublicEcJwk | null;
} {
  try {
    const token = localStorage.getItem(LEASE_TOKEN_STORAGE_KEY);
    const rawJwk = localStorage.getItem(LEASE_PUBJWK_STORAGE_KEY);
    const storedJwk = rawJwk ? sanitizePublicEcJwk(JSON.parse(rawJwk)) : null;
    // Build-pinned public JWK always takes precedence over localStorage when configured
    const pinnedJwk = getPinnedOfflineLeasePublicJwk();
    return {
      token: token && token.trim().length > 0 ? token.trim() : null,
      publicJwk: pinnedJwk ?? storedJwk,
    };
  } catch {
    return { token: null, publicJwk: getPinnedOfflineLeasePublicJwk() };
  }
}

export function saveStoredOfflineLeaseBundle(
  token: string | null,
  publicJwk: PublicEcJwk | null
): void {
  try {
    localStorage.removeItem(LEGACY_HMAC_LEASE_KEY);
    if (token) {
      localStorage.setItem(LEASE_TOKEN_STORAGE_KEY, token);
      const cleanJwk = sanitizePublicEcJwk(publicJwk);
      if (cleanJwk) {
        localStorage.setItem(LEASE_PUBJWK_STORAGE_KEY, JSON.stringify(cleanJwk));
      }
    } else {
      localStorage.removeItem(LEASE_TOKEN_STORAGE_KEY);
      localStorage.removeItem(LEASE_PUBJWK_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStoredOfflineLeaseBundle(): void {
  saveStoredOfflineLeaseBundle(null, null);
}

/**
 * Cryptographically verifies an ES256 signed offline lease token using Web Crypto.
 * Rejects forged, modified, malformed, wrong-course, wrong-audience, future-iat,
 * expired-lease, expired-enrollment, or invalid-version leases.
 */
export async function verifyOfflineLeaseToken(
  token: string | null | undefined,
  publicJwk: PublicEcJwk | null | undefined,
  requiredCourse: string = CEHV13_REQUIRED_COURSE,
  nowMs: number = Date.now()
): Promise<OfflineLeaseVerificationResult> {
  if (!token || typeof token !== 'string' || token.trim().length === 0) {
    return { valid: false, reason: 'no_lease' };
  }
  if (!publicJwk) {
    return { valid: false, reason: 'missing_public_key' };
  }
  const cleanJwk = sanitizePublicEcJwk(publicJwk);
  if (!cleanJwk) {
    return { valid: false, reason: 'invalid_public_key' };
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
    !header.kid ||
    header.kid !== cleanJwk.kid
  ) {
    return { valid: false, reason: 'invalid_header' };
  }

  try {
    const verifyKey = await crypto.subtle.importKey(
      'jwk',
      cleanJwk,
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

  return { valid: true, reason: 'valid_lease', claims };
}

export async function probeEthicalSession(fetcher: typeof fetch = fetch): Promise<EthicalSessionInfo> {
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
      offlineLeasePublicJwk?: PublicEcJwk | null;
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
      const effectivePubJwk =
        getPinnedOfflineLeasePublicJwk() ?? sanitizePublicEcJwk(data.offlineLeasePublicJwk);
      let verifiedClaims: OfflineLeaseClaims | null = null;
      if (data.offlineLeaseToken && effectivePubJwk) {
        const verified = await verifyOfflineLeaseToken(
          data.offlineLeaseToken,
          effectivePubJwk,
          CEHV13_REQUIRED_COURSE
        );
        if (verified.valid) {
          verifiedClaims = verified.claims;
          saveStoredOfflineLeaseBundle(data.offlineLeaseToken, effectivePubJwk);
        } else {
          clearStoredOfflineLeaseBundle();
        }
      } else {
        clearStoredOfflineLeaseBundle();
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
    // immediately clear any cached offline lease
    clearStoredOfflineLeaseBundle();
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
    // Network unreachable: cryptographically verify previously issued ES256 offline lease
    const stored = loadStoredOfflineLeaseBundle();
    if (!stored.token) {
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
      stored.token,
      stored.publicJwk,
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
