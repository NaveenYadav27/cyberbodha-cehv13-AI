/**
 * Same-origin client for the CyberBodha Laptop Lab-Control Server (ops/proxmox-lab-control/local_console.mjs).
 *
 * Security guarantees:
 * - Uses same-origin `/api/auth/*` and `/api/lab/*` endpoints ONLY (`credentials: 'same-origin'`).
 * - NEVER holds or sends Proxmox API tokens, agent tokens, or persistent passwords in React state
 *   or browser storage (localStorage / sessionStorage / IndexedDB).
 * - Sends `X-Requested-With: CyberBodha-Portal` on state-changing requests for CSRF defense.
 */

export interface AllowlistedVmCatalogItem {
  vmid: number;
  expectedName: string;
  role: string;
  storagePool: string;
}

export interface LiveLabAuthStatus {
  serverOnline: boolean;
  authenticated: boolean;
  role: 'admin' | 'student' | null;
  user: string | null;
  learnerId: string | null;
  learnerName: string | null;
  assignedVmid: number | null;
  sessionExpiresAt: string | null;
  httpsSecureCookie?: boolean;
  network?: {
    laptopServer: string;
    proxmoxNode: string;
    storagePool: string;
    upstreamConfigured: boolean;
  };
  allowlistedVms: AllowlistedVmCatalogItem[];
  capabilities?: {
    allowedActions: string[];
    adminOnlyActions: string[];
    powerControlsEnabled?: boolean;
    autoShutdownEnabled?: boolean;
    embeddedNoVnc: boolean;
    noVncStatus: string;
    persistentSessions?: boolean;
    auditLogging?: boolean;
    auditHashChained?: boolean;
    auditSyslogForwarding?: boolean;
  };
}

export interface LiveLabStoragePool {
  name: string;
  type?: string;
  active: boolean;
  enabled?: boolean;
  total_bytes?: number;
  used_bytes?: number;
  avail_bytes?: number;
  error?: string;
}

export interface LiveLabVmItem {
  vmid: number;
  name: string;
  status: string;
  cpu_cores?: number;
  sockets?: number;
  memory_mb?: number;
  cpu_usage_pct?: number | null;
  mem_used_bytes?: number;
  uptime_sec?: number;
  storage_pool?: string | null;
  disk_config?: Record<string, string>;
  network_config?: Record<string, string>;
}

export interface LiveLabInventoryResponse {
  role: 'admin' | 'student';
  node: string;
  version?: string | null;
  cpu_model?: string | null;
  cpu_cores?: number | null;
  memory_total_bytes?: number | null;
  memory_used_bytes?: number | null;
  storage_pool?: LiveLabStoragePool | null;
  allowlisted_vmids?: number[];
  activeConsolesCount?: number;
  auth_mode?: string;
  assignedVmid?: number;
  learnerId?: string;
  learnerName?: string;
  sessionExpiresAt?: string;
  embeddedNoVnc: boolean;
  vms: LiveLabVmItem[];
}

export interface LearnerSessionRecord {
  id: string;
  learnerId: string;
  learnerName: string;
  assignedVmid: number;
  createdAt: string;
  expiresAt: string;
  revoked: boolean;
  expired?: boolean;
  autoShutdownOnExpiry?: boolean;
  activeConsoles?: number;
  notes?: string;
}

export interface VmConsoleGrant {
  vmid: number;
  grantId: string;
  wsPath: string;
  rfbPassword: string;
  expiresInSec: number;
}

export interface LabAuditEvent {
  seq?: number;
  ts: string;
  eventType: string;
  actorRole: string;
  actorId: string;
  clientIp: string;
  vmid: number | null;
  sessionId: string | null;
  outcome: string;
  detail: string;
  prevHash?: string;
  entryHash?: string;
}

export interface LabAuditIntegrity {
  valid: boolean;
  totalEntries: number;
  brokenAtSeq: number | null;
  tailHash: string;
  reason: string | null;
}

const DEFAULT_HEADERS: Record<string, string> = {
  Accept: 'application/json',
  'X-Requested-With': 'CyberBodha-Portal',
};

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    credentials: 'same-origin',
    ...init,
    headers: {
      ...DEFAULT_HEADERS,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers || {}),
    },
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`Lab control server unavailable on this origin (HTTP ${res.status}).`);
  }
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (HTTP ${res.status})`);
  }
  return data;
}

export async function fetchLiveLabAuthStatus(): Promise<LiveLabAuthStatus> {
  try {
    return await apiRequest<LiveLabAuthStatus>('/api/auth/me', { method: 'GET' });
  } catch {
    return {
      serverOnline: false,
      authenticated: false,
      role: null,
      user: null,
      learnerId: null,
      learnerName: null,
      assignedVmid: null,
      sessionExpiresAt: null,
      allowlistedVms: [
        { vmid: 102, expectedName: 'splunk-siem', role: 'SIEM / Log Analysis Lab Host', storagePool: 'lab-lvm' },
        { vmid: 103, expectedName: 'cdop-core', role: 'Core Operations & Defense Target', storagePool: 'lab-lvm' },
        { vmid: 104, expectedName: 'win-srv-22k', role: 'Windows Server 2022 Lab Target', storagePool: 'lab-lvm' },
      ],
      capabilities: {
        allowedActions: ['inventory', 'start', 'shutdown', 'console'],
        adminOnlyActions: ['start', 'shutdown', 'assign_learner_session', 'revoke_learner_session', 'audit_log'],
        embeddedNoVnc: false,
        noVncStatus: 'Requires running the portal through the Tailscale laptop control server (100.67.217.64:8787).',
      },
    };
  }
}

export async function adminLogin(username: string, password: string): Promise<void> {
  await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function learnerLogin(learnerId: string, accessCode: string): Promise<void> {
  await apiRequest('/api/auth/learner-login', {
    method: 'POST',
    body: JSON.stringify({ learnerId, accessCode }),
  });
}

export async function liveLabLogout(): Promise<void> {
  await apiRequest('/api/auth/logout', { method: 'POST' });
}

export async function fetchLiveLabInventory(): Promise<LiveLabInventoryResponse> {
  return apiRequest<LiveLabInventoryResponse>('/api/lab/inventory', { method: 'GET' });
}

export async function controlAllowlistedVm(
  vmid: number,
  action: 'start' | 'shutdown'
): Promise<{ accepted: boolean; vmid: number; action: string; task?: string }> {
  return apiRequest(`/api/lab/vms/${vmid}/${action}`, { method: 'POST' });
}

export async function requestVmConsoleGrant(vmid: number): Promise<VmConsoleGrant> {
  return apiRequest<VmConsoleGrant>(`/api/lab/vms/${vmid}/console-grant`, { method: 'POST' });
}

export async function fetchLearnerSessions(): Promise<{ sessions: LearnerSessionRecord[] }> {
  return apiRequest<{ sessions: LearnerSessionRecord[] }>('/api/lab/sessions', { method: 'GET' });
}

export async function createLearnerSession(input: {
  learnerId: string;
  learnerName: string;
  vmid: number;
  durationMinutes: number;
  autoShutdownOnExpiry?: boolean;
  notes?: string;
}): Promise<{ session: LearnerSessionRecord; oneTimeAccessCode: string }> {
  return apiRequest('/api/lab/sessions', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function revokeLearnerSession(sessionId: string): Promise<{ ok: boolean }> {
  return apiRequest(`/api/lab/sessions/${sessionId}/revoke`, { method: 'POST' });
}

export async function fetchLabAuditLog(
  limit = 60
): Promise<{ events: LabAuditEvent[]; integrity?: LabAuditIntegrity }> {
  return apiRequest<{ events: LabAuditEvent[]; integrity?: LabAuditIntegrity }>(
    `/api/lab/audit?limit=${limit}`,
    { method: 'GET' }
  );
}
