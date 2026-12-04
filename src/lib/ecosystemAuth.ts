/**
 * CyberBodha Ethical Academy — Online Auth Status, Bounded Offline Lease,
 * and Progress Synchronization Client.
 *
 * Clearly distinguishes all 5 operational states:
 * 1. standalone_offline  — Single-file classroom build (`file://` or local unconfigured dev)
 * 2. online_authorized   — Verified online via Cloudflare Edge + auth.cyberbodha.com
 * 3. offline_leased      — Disconnected from network with valid bounded offline lease (<= 24h)
 * 4. offline_lease_expired — Disconnected and bounded lease expired; reconnect required
 * 5. online_denied       — Online check returned unauthenticated / expired / revoked
 */

export type EthicalAuthMode =
  | 'standalone_offline'
  | 'online_authorized'
  | 'offline_leased'
  | 'offline_lease_expired'
  | 'online_denied';

export interface BoundedOfflineLease {
  subject: string;
  email: string;
  courseSlugs: string[];
  issuedAt: string;
  leaseExpiresAt: string;
  enrollmentExpiresAt: string | null;
  entitlementVersion: number;
  signature: string;
}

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
  lease: BoundedOfflineLease | null;
}

const LEASE_STORAGE_KEY = 'cyberbodha_cehv13_offline_lease_v1';

export function isStandaloneOfflineRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.location.protocol === 'file:') return true;
  return Boolean((window as unknown as Record<string, unknown>).__CYBERBODHA_STANDALONE__);
}

export function loadStoredOfflineLease(): BoundedOfflineLease | null {
  try {
    const raw = localStorage.getItem(LEASE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BoundedOfflineLease;
    if (!parsed || typeof parsed.leaseExpiresAt !== 'string' || typeof parsed.subject !== 'string') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredOfflineLease(lease: BoundedOfflineLease | null): void {
  try {
    if (lease) {
      localStorage.setItem(LEASE_STORAGE_KEY, JSON.stringify(lease));
    } else {
      localStorage.removeItem(LEASE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function evaluateOfflineLease(
  lease: BoundedOfflineLease | null,
  nowMs = Date.now()
): { valid: boolean; reason: 'valid_lease' | 'lease_expired' | 'no_lease' } {
  if (!lease) return { valid: false, reason: 'no_lease' };
  const leaseExp = Date.parse(lease.leaseExpiresAt);
  if (Number.isNaN(leaseExp) || leaseExp <= nowMs) {
    return { valid: false, reason: 'lease_expired' };
  }
  if (lease.enrollmentExpiresAt) {
    const enrollExp = Date.parse(lease.enrollmentExpiresAt);
    if (!Number.isNaN(enrollExp) && enrollExp <= nowMs) {
      return { valid: false, reason: 'lease_expired' };
    }
  }
  return { valid: true, reason: 'valid_lease' };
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
      offlineLease?: BoundedOfflineLease | null;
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
      saveStoredOfflineLease(data.offlineLease ?? null);
      return {
        mode: 'online_authorized',
        onlineProtectedMode: true,
        authenticated: true,
        authorized: true,
        reason: data.reason || 'active',
        user: data.user ?? null,
        lease: data.offlineLease ?? null,
      };
    }

    // Online denial (revoked / expired / not_enrolled / unauthenticated): immediately clear cached offline lease
    saveStoredOfflineLease(null);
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
    // Network unreachable: evaluate previously issued bounded offline lease
    const stored = loadStoredOfflineLease();
    const check = evaluateOfflineLease(stored);
    if (check.valid && stored) {
      return {
        mode: 'offline_leased',
        onlineProtectedMode: true,
        authenticated: true,
        authorized: true,
        reason: 'offline_bounded_lease_active',
        user: {
          sub: stored.subject,
          email: stored.email,
          name: stored.email,
          roles: ['student'],
        },
        lease: stored,
      };
    }

    return {
      mode: stored ? 'offline_lease_expired' : 'standalone_offline',
      onlineProtectedMode: Boolean(stored),
      authenticated: false,
      authorized: !stored,
      reason: stored ? 'offline_lease_expired' : 'offline_unconfigured',
      user: null,
      lease: stored,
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
