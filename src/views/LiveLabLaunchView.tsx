import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  FileText,
  HardDrive,
  KeyRound,
  Lock,
  LogOut,
  Monitor,
  MonitorOff,
  Play,
  Power,
  RefreshCw,
  Server,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { IS_PUBLIC_STUDENT_BUILD } from '../config/appMode';
import { NoVncConsolePanel } from '../components/labs/NoVncConsolePanel';
import {
  adminLogin,
  controlAllowlistedVm,
  createLearnerSession,
  fetchLabAuditLog,
  fetchLearnerSessions,
  fetchLiveLabAuthStatus,
  fetchLiveLabInventory,
  LabAuditEvent,
  LabAuditIntegrity,
  learnerLogin,
  LearnerSessionRecord,
  LiveLabAuthStatus,
  LiveLabInventoryResponse,
  liveLabLogout,
  revokeLearnerSession,
} from '../services/liveLabApi';

function formatGiB(bytes?: number | null): string {
  if (!bytes || !Number.isFinite(bytes)) return '—';
  return `${(bytes / 1073741824).toFixed(1)} GiB`;
}

function formatUptime(sec?: number): string {
  if (!sec || sec <= 0) return 'Stopped / 0m';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export const LiveLabLaunchView: React.FC = () => {
  const { navigate } = useApp();

  const [authStatus, setAuthStatus] = useState<LiveLabAuthStatus | null>(null);
  const [inventory, setInventory] = useState<LiveLabInventoryResponse | null>(null);
  const [sessions, setSessions] = useState<LearnerSessionRecord[]>([]);
  const [auditEvents, setAuditEvents] = useState<LabAuditEvent[]>([]);
  const [auditIntegrity, setAuditIntegrity] = useState<LabAuditIntegrity | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ kind: 'info' | 'ok' | 'err'; text: string } | null>(null);

  // Active embedded noVNC console VM (null when closed)
  const [activeConsoleVm, setActiveConsoleVm] = useState<{ vmid: number; name: string } | null>(null);

  // Auth forms (kept strictly in transient React state — NEVER persisted to browser storage)
  const [authTab, setAuthTab] = useState<'student' | 'admin'>(
    IS_PUBLIC_STUDENT_BUILD ? 'student' : 'admin'
  );
  const [adminUser, setAdminUser] = useState('admin');
  const [adminPassword, setAdminPassword] = useState('');
  const [learnerIdInput, setLearnerIdInput] = useState('');
  const [learnerCodeInput, setLearnerCodeInput] = useState('');

  // Admin learner-session assignment form
  const [newLearnerId, setNewLearnerId] = useState('');
  const [newLearnerName, setNewLearnerName] = useState('');
  const [newLearnerVmid, setNewLearnerVmid] = useState<number>(102);
  const [newLearnerDuration, setNewLearnerDuration] = useState<number>(120);
  const [newLearnerAutoShutdown, setNewLearnerAutoShutdown] = useState<boolean>(false);
  const [newLearnerNotes, setNewLearnerNotes] = useState('');
  const [issuedCodeBanner, setIssuedCodeBanner] = useState<{
    learnerId: string;
    vmid: number;
    code: string;
    expiresAt: string;
    autoShutdownOnExpiry: boolean;
  } | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const me = await fetchLiveLabAuthStatus();
      setAuthStatus(me);
      if (me.serverOnline && me.authenticated) {
        try {
          const inv = await fetchLiveLabInventory();
          setInventory(inv);
        } catch (err) {
          setInventory(null);
          setBanner({
            kind: 'err',
            text: err instanceof Error ? err.message : 'Unable to reach Proxmox host agent.',
          });
        }
        if (me.role === 'admin') {
          try {
            const [sessRes, auditRes] = await Promise.all([
              fetchLearnerSessions(),
              fetchLabAuditLog(50),
            ]);
            setSessions(sessRes.sessions);
            setAuditEvents(auditRes.events);
            setAuditIntegrity(auditRes.integrity || null);
          } catch {
            setSessions([]);
            setAuditEvents([]);
            setAuditIntegrity(null);
          }
        } else {
          setSessions([]);
          setAuditEvents([]);
          setAuditIntegrity(null);
        }
      } else {
        setInventory(null);
        setSessions([]);
        setAuditEvents([]);
        setActiveConsoleVm(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setBusyAction('admin-login');
    try {
      await adminLogin(adminUser.trim() || 'admin', adminPassword);
      setAdminPassword('');
      setBanner({ kind: 'ok', text: 'Authenticated as Admin via server-side HttpOnly session.' });
      await loadAll();
    } catch (err) {
      setBanner({ kind: 'err', text: err instanceof Error ? err.message : 'Admin login failed.' });
    } finally {
      setBusyAction(null);
    }
  };

  const handleLearnerSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setBusyAction('learner-login');
    try {
      await learnerLogin(learnerIdInput.trim(), learnerCodeInput.trim());
      setLearnerCodeInput('');
      setBanner({
        kind: 'ok',
        text: 'Authenticated into your approved scoped live lab session.',
      });
      await loadAll();
    } catch (err) {
      setBanner({ kind: 'err', text: err instanceof Error ? err.message : 'Learner login failed.' });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSignOut = async () => {
    setBanner(null);
    setIssuedCodeBanner(null);
    setActiveConsoleVm(null);
    setBusyAction('logout');
    try {
      await liveLabLogout();
      setInventory(null);
      setSessions([]);
      setAuditEvents([]);
      setBanner({ kind: 'info', text: 'Signed out cleanly. Server session and any live console sockets revoked.' });
      await loadAll();
    } catch (err) {
      setBanner({ kind: 'err', text: err instanceof Error ? err.message : 'Logout failed.' });
    } finally {
      setBusyAction(null);
    }
  };

  const handleVmPower = async (vmid: number, vmName: string, action: 'start' | 'shutdown') => {
    if (action === 'shutdown') {
      const ok = window.confirm(
        `Request graceful ACPI shutdown for allowlisted VM ${vmid} (${vmName}) on proxmox2?`
      );
      if (!ok) return;
      if (activeConsoleVm?.vmid === vmid) setActiveConsoleVm(null);
    }
    setBanner({ kind: 'info', text: `Sending ${action} request for VM ${vmid} (${vmName})…` });
    setBusyAction(`${vmid}-${action}`);
    try {
      const res = await controlAllowlistedVm(vmid, action);
      setBanner({
        kind: 'ok',
        text: `Proxmox accepted ${res.action} for VM ${res.vmid}. Refreshing live status shortly…`,
      });
      window.setTimeout(() => {
        loadAll();
      }, 1500);
    } catch (err) {
      setBanner({ kind: 'err', text: err instanceof Error ? err.message : 'VM action failed.' });
    } finally {
      setBusyAction(null);
    }
  };

  const handleAssignLearner = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setBusyAction('create-session');
    try {
      const res = await createLearnerSession({
        learnerId: newLearnerId.trim(),
        learnerName: newLearnerName.trim() || newLearnerId.trim(),
        vmid: newLearnerVmid,
        durationMinutes: newLearnerDuration,
        autoShutdownOnExpiry: newLearnerAutoShutdown,
        notes: newLearnerNotes.trim(),
      });
      setIssuedCodeBanner({
        learnerId: res.session.learnerId,
        vmid: res.session.assignedVmid,
        code: res.oneTimeAccessCode,
        expiresAt: res.session.expiresAt,
        autoShutdownOnExpiry: Boolean(res.session.autoShutdownOnExpiry),
      });
      setNewLearnerId('');
      setNewLearnerName('');
      setNewLearnerNotes('');
      setBanner({
        kind: 'ok',
        text: `Assigned VM ${res.session.assignedVmid} to learner ${res.session.learnerId} (persisted on laptop server). Copy the one-time access code now.`,
      });
      await loadAll();
    } catch (err) {
      setBanner({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to assign learner session.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    setBusyAction(`revoke-${sessionId}`);
    try {
      await revokeLearnerSession(sessionId);
      setBanner({
        kind: 'info',
        text: `Revoked learner session ${sessionId} and immediately terminated any active noVNC console.`,
      });
      await loadAll();
    } catch (err) {
      setBanner({ kind: 'err', text: err instanceof Error ? err.message : 'Revoke failed.' });
    } finally {
      setBusyAction(null);
    }
  };

  const catalog = authStatus?.allowlistedVms || [];
  const noVncAvailable = Boolean(authStatus?.serverOnline && authStatus?.capabilities?.embeddedNoVnc);
  const powerControlsEnabled = Boolean(authStatus?.capabilities?.powerControlsEnabled);
  const autoShutdownEnabled = Boolean(authStatus?.capabilities?.autoShutdownEnabled);

  return (
    <div className="cb-stack">
      {/* Header Strip */}
      <div
        className="cb-between"
        style={{ paddingBottom: 12, borderBottom: '1px solid var(--border-light)' }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="cb-badge cb-badge-official">Live Lab Infrastructure • Tailscale Only</span>
            <span className="cb-badge cb-badge-blue">Laptop Control: 100.67.217.64:8787</span>
            <span className="cb-badge cb-badge-supp">VM Host: proxmox2 (lab-lvm)</span>
            {noVncAvailable ? (
              <span className="cb-badge cb-badge-green">
                <Monitor size={11} /> Authenticated noVNC WS Proxy Active
              </span>
            ) : (
              <span className="cb-badge cb-badge-amber">
                <MonitorOff size={11} /> Live Server Required for noVNC
              </span>
            )}
            {authStatus?.serverOnline && (
              <span className={`cb-badge ${powerControlsEnabled ? 'cb-badge-blue' : 'cb-badge-amber'}`}>
                {powerControlsEnabled
                  ? 'VM Power Controls: Enabled'
                  : 'Acceptance Mode: VM Power & Auto-Shutdown Disabled'}
              </span>
            )}
            {authStatus?.serverOnline && (
              <span className={`cb-badge ${authStatus.httpsSecureCookie ? 'cb-badge-green' : 'cb-badge-amber'}`}>
                {authStatus.httpsSecureCookie
                  ? 'HTTPS Secure Cookies Active'
                  : 'Tailscale HTTP (Enable Tailscale Serve for HTTPS)'}
              </span>
            )}
          </div>
          <h1 style={{ margin: '6px 0 2px', fontSize: 21, fontWeight: 800, color: 'var(--navy-950)' }}>
            Live Proxmox Lab Launch Panel
          </h1>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Least-privilege Proxmox API token control plane with persistent learner sessions, audit logging, and
            authenticated same-origin noVNC WebSocket console for allowlisted VMs (102, 103, 104). All 9 simulated labs
            remain preserved.
          </p>
        </div>

        <div className="cb-row" style={{ gap: 8 }}>
          <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('labs')}>
            Open Simulated Labs (9)
          </button>
          <button type="button" className="cb-btn cb-btn-sm" onClick={loadAll} disabled={loading}>
            <RefreshCw size={13} /> Refresh
          </button>
          {authStatus?.authenticated && (
            <button
              type="button"
              className="cb-btn cb-btn-sm cb-btn-ghost"
              onClick={handleSignOut}
              disabled={busyAction === 'logout'}
            >
              <LogOut size={13} /> Sign Out
            </button>
          )}
        </div>
      </div>

      {/* Security & Architecture Boundaries */}
      <div className="cb-grid-2">
        <div className="cb-card-blue" style={{ padding: '10px 12px', fontSize: 12.5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
            <ShieldCheck size={15} color="#1d4ed8" />
            Server-Side Credential &amp; Least-Privilege Boundary
          </div>
          <div style={{ lineHeight: 1.5 }}>
            Browser talks <strong>same-origin</strong> to the laptop control server (<code>100.67.217.64:8787</code> or
            Tailscale Serve HTTPS). Both <code>PVE_LAB_AGENT_TOKEN</code> and the least-privilege Proxmox{' '}
            <code>PVEAPIToken</code> stay strictly server-side. Only <strong>inventory</strong>,{' '}
            <strong>start</strong>, <strong>graceful shutdown</strong>, and <strong>scoped noVNC console</strong>{' '}
            exist—zero clone, delete, snapshot rollback, shell, or arbitrary command endpoints.
          </div>
        </div>

        <div className="cb-card-amber" style={{ padding: '10px 12px', fontSize: 12.5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
            <AlertTriangle size={15} color="#b45309" />
            Role Separation &amp; Deployment Boundary
          </div>
          <div style={{ lineHeight: 1.5 }}>
            <strong>Admin-Only:</strong> VM Start / Graceful Shutdown, Learner Session Assignment/Revocation, and
            Security Audit Logs.<br />
            <strong>Authenticated Learner:</strong> Sees <strong>only</strong> their assigned VM and may launch its
            authenticated noVNC console until expiry or immediate admin revocation. Static Netlify previews cannot host
            the Proxmox proxy.
          </div>
        </div>
      </div>

      {banner && (
        <div
          className={
            banner.kind === 'ok'
              ? 'cb-card-green'
              : banner.kind === 'err'
              ? 'cb-card-red'
              : 'cb-card-blue'
          }
          style={{ padding: '10px 12px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}
          role="status"
        >
          {banner.kind === 'ok' ? (
            <CheckCircle2 size={15} color="#059669" />
          ) : banner.kind === 'err' ? (
            <XCircle size={15} color="#dc2626" />
          ) : (
            <Server size={15} color="#1d4ed8" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {/* CASE 1: Static Preview / Offline Server */}
      {!loading && authStatus && !authStatus.serverOnline && (
        <div className="cb-card cb-stack-sm" style={{ borderLeft: '4px solid #d97706' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldAlert size={18} color="#b45309" />
            <strong style={{ fontSize: 15, color: 'var(--navy-950)' }}>
              Laptop Lab-Control Server Not Reachable on This Origin
            </strong>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            You are viewing a static portal preview (or the laptop server is stopped). All{' '}
            <strong>Simulated Labs</strong>, Module 01 Visual Pilot, and Module 02 Visual Experience work 100% offline.
            To launch live Proxmox VMs and the embedded noVNC console over Tailscale:
          </p>
          <ol style={{ margin: '0 0 6px', paddingLeft: 20, fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.6 }}>
            <li>
              Run least-privilege <code>proxmox_agent.py</code> on <code>proxmox2</code> (
              <code>100.118.161.17:8790</code>).
            </li>
            <li>
              Start <code>node .\ops\proxmox-lab-control\local_console.mjs</code> on the laptop (
              <code>100.67.217.64:8787</code>), optionally fronted by <code>tailscale serve</code> HTTPS.
            </li>
            <li>Open the laptop portal URL over Tailscale and sign in as Admin or with a Learner Session Code.</li>
          </ol>

          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginTop: 4 }}>
            ALLOWLISTED LAB TOPOLOGY (REFERENCE ONLY — NOT LIVE CONNECTED)
          </div>
          <div className="cb-grid-3">
            {catalog.map((vm) => (
              <div
                key={vm.vmid}
                style={{
                  border: '1px solid var(--border-light)',
                  borderRadius: 8,
                  padding: 10,
                  background: '#f8fafc',
                }}
              >
                <div className="cb-between">
                  <strong>{vm.expectedName}</strong>
                  <span className="cb-badge cb-badge-navy">VM {vm.vmid}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{vm.role}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>
                  Storage: <code>{vm.storagePool}</code> • Status: <strong>Offline</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CASE 2: Laptop Server Online — Authentication Required */}
      {!loading && authStatus?.serverOnline && !authStatus.authenticated && (
        <div className="cb-card cb-stack">
          <div className="cb-between">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Lock size={17} color="#1d4ed8" />
              <strong style={{ fontSize: 15, color: 'var(--navy-950)' }}>
                Authentication Required (Tailscale Server-Side Session)
              </strong>
            </div>
            <div className="cb-row" style={{ gap: 6 }}>
              <button
                type="button"
                className={`cb-btn cb-btn-sm ${authTab === 'student' ? 'cb-btn-primary' : ''}`}
                onClick={() => setAuthTab('student')}
              >
                <UserCheck size={13} /> Student Live Lab Sign-In
              </button>
              <button
                type="button"
                className={`cb-btn cb-btn-sm ${authTab === 'admin' ? 'cb-btn-primary' : ''}`}
                onClick={() => setAuthTab('admin')}
              >
                <KeyRound size={13} /> Admin Control Sign-In (Admin-Only)
              </button>
            </div>
          </div>

          {authTab === 'student' ? (
            <form onSubmit={handleLearnerSignIn} className="cb-stack-sm" style={{ maxWidth: 460 }}>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                Sign in with the <strong>Learner ID</strong> and one-time <strong>Session Access Code</strong> issued by
                your instructor. You will see only your single approved VM and its live noVNC console.
              </div>
              <div>
                <label className="cb-label" htmlFor="cb-learner-id">
                  Learner ID
                </label>
                <input
                  id="cb-learner-id"
                  type="text"
                  className="cb-input"
                  value={learnerIdInput}
                  onChange={(e) => setLearnerIdInput(e.target.value)}
                  placeholder="e.g., CB-STU-101"
                  required
                  autoComplete="username"
                />
              </div>
              <div>
                <label className="cb-label" htmlFor="cb-learner-code">
                  Session Access Code
                </label>
                <input
                  id="cb-learner-code"
                  type="password"
                  className="cb-input cb-mono"
                  value={learnerCodeInput}
                  onChange={(e) => setLearnerCodeInput(e.target.value)}
                  placeholder="Enter instructor-issued session access code"
                  required
                  autoComplete="current-password"
                />
              </div>
              <div>
                <button
                  type="submit"
                  className="cb-btn cb-btn-primary"
                  disabled={busyAction === 'learner-login'}
                >
                  <UserCheck size={14} /> Sign In to Assigned Lab Session
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleAdminSignIn} className="cb-stack-sm" style={{ maxWidth: 460 }}>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                <strong>Admin-Only:</strong> Sign in with the laptop server credentials (username defaults to{' '}
                <code>admin</code>; if unset, copy the one-run password printed in the laptop terminal).
              </div>
              <div>
                <label className="cb-label" htmlFor="cb-admin-user">
                  Console Username
                </label>
                <input
                  id="cb-admin-user"
                  type="text"
                  className="cb-input"
                  value={adminUser}
                  onChange={(e) => setAdminUser(e.target.value)}
                  required
                  autoComplete="username"
                />
              </div>
              <div>
                <label className="cb-label" htmlFor="cb-admin-pass">
                  Console Password
                </label>
                <input
                  id="cb-admin-pass"
                  type="password"
                  className="cb-input cb-mono"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="16+ char password from laptop terminal"
                  required
                  autoComplete="current-password"
                />
              </div>
              <div>
                <button
                  type="submit"
                  className="cb-btn cb-btn-blue"
                  disabled={busyAction === 'admin-login'}
                >
                  <KeyRound size={14} /> Sign In as Admin
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* CASE 3: Authenticated (Admin OR Scoped Student) */}
      {!loading && authStatus?.serverOnline && authStatus.authenticated && (
        <div className="cb-stack">
          {/* Embedded Live noVNC Console (When Launched) */}
          {activeConsoleVm && authStatus.role && (
            <NoVncConsolePanel
              vmid={activeConsoleVm.vmid}
              vmName={activeConsoleVm.name}
              role={authStatus.role}
              sessionExpiresAt={authStatus.sessionExpiresAt}
              onClose={() => setActiveConsoleVm(null)}
              onSessionTerminated={(reason) => {
                setBanner({ kind: 'err', text: reason });
                loadAll();
              }}
            />
          )}

          {/* Active Session Summary Strip */}
          <div className="cb-card" style={{ background: '#f8fbff' }}>
            <div className="cb-between">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className={`cb-badge ${authStatus.role === 'admin' ? 'cb-badge-blue' : 'cb-badge-green'}`}>
                  Role:{' '}
                  {authStatus.role === 'admin'
                    ? 'Admin (VM Power + Console + Session Control)'
                    : 'Student (Scoped Single-VM + Console Session)'}
                </span>
                <strong style={{ fontSize: 14, color: 'var(--navy-950)' }}>
                  {authStatus.role === 'admin'
                    ? `Signed in as ${authStatus.user}`
                    : `${authStatus.learnerName || authStatus.learnerId} (${authStatus.learnerId}) — Assigned VM ${authStatus.assignedVmid}`}
                </strong>
              </div>
              {authStatus.sessionExpiresAt && (
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Session expires: {new Date(authStatus.sessionExpiresAt).toLocaleString()}
                </span>
              )}
            </div>

            {/* Proxmox Host Hardware & lab-lvm Summary (Admin-Only Telemetry) */}
            {authStatus.role === 'admin' && inventory && (
              <div className="cb-grid-3" style={{ marginTop: 12 }}>
                <div style={{ background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: 8, padding: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Server size={12} /> PROXMOX NODE ({inventory.auth_mode || 'pve-api-token'})
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--navy-950)', marginTop: 2 }}>
                    {inventory.node}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                    {inventory.version || 'PVE host online via 100.118.161.17:8790'} • Live consoles:{' '}
                    <strong>{inventory.activeConsolesCount ?? 0}</strong>
                  </div>
                </div>

                <div style={{ background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: 8, padding: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Cpu size={12} /> HOST CPU &amp; MEMORY
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--navy-950)', marginTop: 2 }}>
                    {inventory.cpu_cores ?? '?'} cores • {formatGiB(inventory.memory_used_bytes)} /{' '}
                    {formatGiB(inventory.memory_total_bytes)}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {inventory.cpu_model || 'Host CPU info'}
                  </div>
                </div>

                <div style={{ background: '#ffffff', border: '1px solid var(--border-light)', borderRadius: 8, padding: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <HardDrive size={12} /> LAB STORAGE POOL
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--navy-950)', marginTop: 2 }}>
                    {inventory.storage_pool?.name || 'lab-lvm'}{' '}
                    <span
                      className={`cb-badge ${inventory.storage_pool?.active ? 'cb-badge-green' : 'cb-badge-amber'}`}
                      style={{ fontSize: 10 }}
                    >
                      {inventory.storage_pool?.active ? 'Active' : 'Check Pool'}
                    </span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                    {inventory.storage_pool?.total_bytes
                      ? `${formatGiB(inventory.storage_pool.used_bytes)} used / ${formatGiB(inventory.storage_pool.total_bytes)} total`
                      : inventory.storage_pool?.error || 'Pool status reported by proxmox2'}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Allowlisted Lab VMs Launch Cards */}
          <div className="cb-stack-sm">
            <div className="cb-between">
              <strong style={{ fontSize: 15, color: 'var(--navy-950)' }}>
                {authStatus.role === 'admin'
                  ? 'Allowlisted Lab VMs (Admin Power + Authenticated noVNC Console)'
                  : `Your Approved Assigned Lab VM (VM ${authStatus.assignedVmid})`}
              </strong>
              <span className="cb-badge cb-badge-green">
                <Monitor size={11} /> Same-Origin WebSocket noVNC Ready
              </span>
            </div>

            {!inventory ? (
              <div className="cb-card-amber" style={{ padding: 12, fontSize: 13 }}>
                Connected to the laptop server, but upstream Proxmox host inventory is currently unavailable. Verify{' '}
                <code>proxmox_agent.py</code> on <code>100.118.161.17:8790</code>, <code>PVE_LAB_AGENT_TOKEN</code>,
                and the least-privilege <code>PVE_API_TOKEN_ID</code> / <code>PVE_API_TOKEN_SECRET</code>.
              </div>
            ) : inventory.vms.length === 0 ? (
              <div className="cb-card" style={{ fontSize: 13 }}>
                No matching allowlisted VM returned from Proxmox node <code>{inventory.node}</code>.
              </div>
            ) : (
              <div className="cb-grid-3">
                {inventory.vms.map((vm) => {
                  const isRunning = vm.status === 'running';
                  const catInfo = catalog.find((c) => c.vmid === vm.vmid);
                  const isConsoleOpen = activeConsoleVm?.vmid === vm.vmid;
                  return (
                    <article key={vm.vmid} className="cb-card cb-stack-sm">
                      <div className="cb-between">
                        <div>
                          <h2 style={{ margin: 0, fontSize: 16, color: 'var(--navy-950)' }}>{vm.name}</h2>
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                            {catInfo?.role || 'Allowlisted CEH v13 Lab VM'}
                          </div>
                        </div>
                        <span className="cb-badge cb-badge-navy">VM {vm.vmid}</span>
                      </div>

                      <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap' }}>
                        <span className={`cb-badge ${isRunning ? 'cb-badge-green' : 'cb-badge-amber'}`}>
                          Status: {vm.status}
                        </span>
                        <span className="cb-badge cb-badge-supp">Pool: {vm.storage_pool || 'lab-lvm'}</span>
                      </div>

                      <div
                        style={{
                          background: '#f8fafc',
                          borderRadius: 8,
                          padding: 9,
                          fontSize: 12.5,
                          color: 'var(--text-secondary)',
                          lineHeight: 1.55,
                        }}
                      >
                        <div>
                          <strong>Resources:</strong> {vm.cpu_cores ?? '?'} vCPU • {vm.memory_mb ?? '?'} MB RAM
                        </div>
                        {typeof vm.cpu_usage_pct === 'number' && (
                          <div>
                            <strong>Live CPU / RAM:</strong> {vm.cpu_usage_pct}% CPU • {formatGiB(vm.mem_used_bytes)} used
                          </div>
                        )}
                        <div>
                          <strong>Uptime:</strong> {formatUptime(vm.uptime_sec)}
                        </div>
                      </div>

                      {authStatus.role === 'admin' && (vm.disk_config || vm.network_config) && (
                        <details style={{ fontSize: 12 }}>
                          <summary style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--blue-600)' }}>
                            Disk ({Object.keys(vm.disk_config || {}).length}) &amp; NIC (
                            {Object.keys(vm.network_config || {}).length}) mapping
                          </summary>
                          <pre
                            className="cb-terminal"
                            style={{ marginTop: 6, fontSize: 11, maxHeight: 140, overflow: 'auto' }}
                          >
                            {JSON.stringify(
                              { disks: vm.disk_config || {}, networks: vm.network_config || {} },
                              null,
                              2
                            )}
                          </pre>
                        </details>
                      )}

                      {/* Authenticated noVNC Console Launch Button (Available to Admin & Assigned Learner when VM is running) */}
                      <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                        <button
                          type="button"
                          className={`cb-btn cb-btn-sm ${isConsoleOpen ? 'cb-btn-primary' : 'cb-btn-blue'}`}
                          disabled={!isRunning}
                          onClick={() => setActiveConsoleVm({ vmid: vm.vmid, name: vm.name })}
                          title={
                            isRunning
                              ? 'Open authenticated in-browser noVNC console'
                              : 'VM must be running before launching noVNC console'
                          }
                        >
                          <Monitor size={13} /> {isConsoleOpen ? 'Console Active' : 'Launch Live noVNC Console'}
                        </button>
                      </div>

                      {/* Admin-Only Start / Graceful Shutdown Controls (Fail-Closed in Acceptance Mode) */}
                      {authStatus.role === 'admin' ? (
                        <div className="cb-stack-sm" style={{ gap: 4, marginTop: 2 }}>
                          <div className="cb-row" style={{ gap: 8 }}>
                            <button
                              type="button"
                              className="cb-btn cb-btn-sm cb-btn-primary"
                              disabled={!powerControlsEnabled || isRunning || busyAction === `${vm.vmid}-start`}
                              onClick={() => handleVmPower(vm.vmid, vm.name, 'start')}
                              title={
                                powerControlsEnabled
                                  ? 'Start allowlisted VM'
                                  : 'Disabled in Acceptance Mode (LAB_ENABLE_POWER_CONTROLS=0)'
                              }
                            >
                              <Play size={13} /> Start VM
                            </button>
                            <button
                              type="button"
                              className="cb-btn cb-btn-sm"
                              disabled={!powerControlsEnabled || !isRunning || busyAction === `${vm.vmid}-shutdown`}
                              onClick={() => handleVmPower(vm.vmid, vm.name, 'shutdown')}
                              title={
                                powerControlsEnabled
                                  ? 'Request graceful ACPI shutdown'
                                  : 'Disabled in Acceptance Mode (LAB_ENABLE_POWER_CONTROLS=0)'
                              }
                            >
                              <Power size={13} /> Graceful Shutdown
                            </button>
                          </div>
                          {!powerControlsEnabled && (
                            <div style={{ fontSize: 11, color: '#92400e' }}>
                              Power controls locked in Acceptance Mode (<code>LAB_ENABLE_POWER_CONTROLS=0</code>).
                            </div>
                          )}
                        </div>
                      ) : (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          VM Start and Graceful Shutdown are Admin-Only.{' '}
                          {!isRunning
                            ? 'Ask your instructor to start your assigned VM before launching the console.'
                            : 'Click Launch Live noVNC Console above to interact with your assigned VM.'}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* ADMIN-ONLY: Persistent Learner Session Manager */}
          {authStatus.role === 'admin' && (
            <div className="cb-card cb-stack">
              <div className="cb-between">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Users size={17} color="#1d4ed8" />
                  <strong style={{ fontSize: 15, color: 'var(--navy-950)' }}>
                    Admin-Only: Persistent Learner Lab Sessions &amp; Expiry Policy
                  </strong>
                </div>
                <span className="cb-badge cb-badge-blue">Persisted on Laptop Server • Instant Revoke</span>
              </div>

              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Assign a learner strictly to one allowlisted VMID (102, 103, or 104). Sessions survive laptop server
                restarts (stored hashed in <code>ops/proxmox-lab-control/data/</code>). Revoking or expiry immediately
                disconnects any live noVNC WebSocket.
              </p>

              {issuedCodeBanner && (
                <div className="cb-card-green cb-stack-sm" style={{ padding: 12 }}>
                  <strong>One-Time Access Code Generated (Shown Once — Never Stored in Browser):</strong>
                  <div className="cb-mono" style={{ fontSize: 13 }}>
                    Learner ID: <strong>{issuedCodeBanner.learnerId}</strong> | Assigned VM:{' '}
                    <strong>{issuedCodeBanner.vmid}</strong> | Access Code:{' '}
                    <strong>{issuedCodeBanner.code}</strong>
                  </div>
                  <div style={{ fontSize: 11.5 }}>
                    Expires: {new Date(issuedCodeBanner.expiresAt).toLocaleString()} • Auto-shutdown on expiry:{' '}
                    <strong>{issuedCodeBanner.autoShutdownOnExpiry ? 'Enabled (Graceful ACPI)' : 'Off'}</strong>
                  </div>
                </div>
              )}

              <form onSubmit={handleAssignLearner} className="cb-grid-3" style={{ alignItems: 'end' }}>
                <div>
                  <label className="cb-label" htmlFor="assign-learner-id">
                    Learner ID
                  </label>
                  <input
                    id="assign-learner-id"
                    type="text"
                    className="cb-input"
                    placeholder="CB-STU-204"
                    value={newLearnerId}
                    onChange={(e) => setNewLearnerId(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="cb-label" htmlFor="assign-learner-name">
                    Learner Name
                  </label>
                  <input
                    id="assign-learner-name"
                    type="text"
                    className="cb-input"
                    placeholder="Student Name"
                    value={newLearnerName}
                    onChange={(e) => setNewLearnerName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="cb-label" htmlFor="assign-vmid">
                    Approved VMID
                  </label>
                  <select
                    id="assign-vmid"
                    className="cb-select"
                    value={newLearnerVmid}
                    onChange={(e) => setNewLearnerVmid(Number(e.target.value))}
                  >
                    {catalog.map((vm) => (
                      <option key={vm.vmid} value={vm.vmid}>
                        VM {vm.vmid} ({vm.expectedName})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="cb-label" htmlFor="assign-duration">
                    Session Duration (minutes)
                  </label>
                  <input
                    id="assign-duration"
                    type="number"
                    min={1}
                    max={480}
                    className="cb-input"
                    value={newLearnerDuration}
                    onChange={(e) => setNewLearnerDuration(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="cb-label" htmlFor="assign-notes">
                    Notes (Optional)
                  </label>
                  <input
                    id="assign-notes"
                    type="text"
                    className="cb-input"
                    placeholder="e.g., Module 02 SIEM exercise"
                    value={newLearnerNotes}
                    onChange={(e) => setNewLearnerNotes(e.target.value)}
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    className="cb-btn cb-btn-primary"
                    disabled={busyAction === 'create-session'}
                    style={{ width: '100%' }}
                  >
                    <UserCheck size={14} /> Issue Scoped Session
                  </button>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 7,
                      fontSize: 12.5,
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      disabled={!autoShutdownEnabled}
                      checked={autoShutdownEnabled && newLearnerAutoShutdown}
                      onChange={(e) => setNewLearnerAutoShutdown(e.target.checked)}
                    />
                    <span>
                      <strong>Auto-shutdown policy on expiry:</strong>{' '}
                      {autoShutdownEnabled
                        ? 'Request graceful ACPI shutdown when this session expires (only if no other active learner session is assigned to the same VM).'
                        : 'Disabled in Acceptance Mode (set LAB_ENABLE_POWER_CONTROLS=1 and LAB_ENABLE_AUTO_SHUTDOWN=1 only after host acceptance passes).'}
                    </span>
                  </label>
                </div>
              </form>

              {sessions.length > 0 && (
                <div className="cb-stack-sm">
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)' }}>
                    PERSISTED LEARNER SESSIONS ({sessions.length})
                  </div>
                  {sessions.map((s) => (
                    <div
                      key={s.id}
                      className="cb-between"
                      style={{
                        border: '1px solid var(--border-light)',
                        borderRadius: 8,
                        padding: '8px 10px',
                        background: s.revoked || s.expired ? '#f8fafc' : '#ffffff',
                        fontSize: 12.5,
                      }}
                    >
                      <div>
                        <strong>{s.learnerName}</strong> (<code>{s.learnerId}</code>) →{' '}
                        <span className="cb-badge cb-badge-navy">VM {s.assignedVmid}</span>{' '}
                        <span
                          className={`cb-badge ${
                            s.revoked ? 'cb-badge-red' : s.expired ? 'cb-badge-amber' : 'cb-badge-green'
                          }`}
                        >
                          {s.revoked ? 'Revoked' : s.expired ? 'Expired' : 'Active'}
                        </span>
                        {Boolean(s.activeConsoles && s.activeConsoles > 0) && (
                          <span className="cb-badge cb-badge-blue" style={{ marginLeft: 4 }}>
                            <Monitor size={10} /> {s.activeConsoles} live console
                          </span>
                        )}
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                          Expires: {new Date(s.expiresAt).toLocaleString()}
                          {s.autoShutdownOnExpiry ? ' • Auto-shutdown on expiry' : ''}
                          {s.notes ? ` • ${s.notes}` : ''}
                        </div>
                      </div>
                      {!s.revoked && !s.expired && (
                        <button
                          type="button"
                          className="cb-btn cb-btn-sm"
                          disabled={busyAction === `revoke-${s.id}`}
                          onClick={() => handleRevokeSession(s.id)}
                        >
                          Revoke &amp; Disconnect
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADMIN-ONLY: Append-Only Security Audit Log */}
          {authStatus.role === 'admin' && (
            <div className="cb-card cb-stack-sm">
              <div className="cb-between">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <FileText size={16} color="#1d4ed8" />
                  <strong style={{ fontSize: 15, color: 'var(--navy-950)' }}>
                    Admin-Only: Hash-Chained Security Audit Log ({auditEvents.length} recent)
                  </strong>
                  {auditIntegrity && (
                    <span className={`cb-badge ${auditIntegrity.valid ? 'cb-badge-green' : 'cb-badge-red'}`}>
                      {auditIntegrity.valid
                        ? `SHA-256 Chain Intact (${auditIntegrity.totalEntries} entries)`
                        : `CHAIN TAMPER DETECTED at seq ${auditIntegrity.brokenAtSeq}`}
                    </span>
                  )}
                  <span className="cb-badge cb-badge-supp">
                    {authStatus.capabilities?.auditSyslogForwarding
                      ? 'External Syslog Forwarding: Active'
                      : 'Local Hash-Chained JSONL (Configure LAB_AUDIT_SYSLOG_HOST for off-host immutability)'}
                  </span>
                </div>
                <button type="button" className="cb-btn cb-btn-sm" onClick={loadAll}>
                  <RefreshCw size={12} /> Refresh &amp; Verify Chain
                </button>
              </div>

              {auditEvents.length === 0 ? (
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>No audit events recorded yet.</div>
              ) : (
                <div style={{ overflowX: 'auto', maxHeight: 260, overflowY: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)' }}>
                        <th style={{ padding: '6px 8px' }}>Time</th>
                        <th style={{ padding: '6px 8px' }}>Event</th>
                        <th style={{ padding: '6px 8px' }}>Actor</th>
                        <th style={{ padding: '6px 8px' }}>VM</th>
                        <th style={{ padding: '6px 8px' }}>Outcome</th>
                        <th style={{ padding: '6px 8px' }}>Detail</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditEvents.map((ev, i) => (
                        <tr key={`${ev.ts}-${i}`} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td className="cb-mono" style={{ padding: '5px 8px', whiteSpace: 'nowrap', fontSize: 11 }}>
                            {new Date(ev.ts).toLocaleTimeString()}
                          </td>
                          <td className="cb-mono" style={{ padding: '5px 8px', fontWeight: 700, fontSize: 11 }}>
                            {ev.eventType}
                          </td>
                          <td style={{ padding: '5px 8px', whiteSpace: 'nowrap' }}>
                            {ev.actorRole}:<code>{ev.actorId}</code>
                          </td>
                          <td style={{ padding: '5px 8px' }}>{ev.vmid ?? '—'}</td>
                          <td style={{ padding: '5px 8px' }}>
                            <span
                              className={`cb-badge ${
                                ev.outcome === 'denied' || ev.outcome === 'failed'
                                  ? 'cb-badge-red'
                                  : ev.outcome === 'terminated' || ev.outcome === 'expired'
                                  ? 'cb-badge-amber'
                                  : 'cb-badge-green'
                              }`}
                              style={{ fontSize: 10 }}
                            >
                              {ev.outcome}
                            </span>
                          </td>
                          <td style={{ padding: '5px 8px', color: 'var(--text-secondary)' }}>{ev.detail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
