import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CloudUpload,
  GraduationCap,
  Lock,
  LogIn,
  LogOut,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import {
  probeEthicalSession,
  syncProgressOnline,
  type EthicalSessionInfo,
} from '../lib/ecosystemAuth';
import { useApp } from '../context/AppContext';

function envUrl(key: string, fallback: string): string {
  const val = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.[key];
  return val && val.trim().length > 0 ? val.trim().replace(/\/+$/, '') : fallback;
}

export const ECOSYSTEM_URLS = {
  home: envUrl('VITE_CYBERBODHA_HOME_URL', 'https://cyberbodha.com'),
  socAcademy: envUrl('VITE_SOC_ACADEMY_URL', 'https://socacademy.cyberbodha.com'),
  ethicalAcademy: envUrl('VITE_ETHICAL_ACADEMY_URL', 'https://ethicalacademy.cyberbodha.com'),
};

export const EcosystemNavBar: React.FC = () => {
  const { state } = useApp();
  const [session, setSession] = useState<EthicalSessionInfo | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void probeEthicalSession().then((info) => {
      if (active) setSession(info);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSyncNow = async () => {
    setSyncMessage('Syncing...');
    const res = await syncProgressOnline(state);
    if (res.synced) {
      setSyncMessage('Synced');
    } else if (res.reason === 'sync_storage_not_configured') {
      setSyncMessage('Local IndexedDB');
    } else if (res.reason === 'offline_queued_in_indexeddb') {
      setSyncMessage('Saved offline');
    } else {
      setSyncMessage(`Sync blocked (${res.reason || 'denied'})`);
    }
    setTimeout(() => setSyncMessage(null), 4000);
  };

  const loginHref = session?.onlineProtectedMode
    ? '/auth/login?returnTo=%2F'
    : `${ECOSYSTEM_URLS.home}/auth/login?returnTo=%2Fstudent`;

  return (
    <>
      <nav
        aria-label="CyberBodha ecosystem navigation"
        style={{
          background: '#050b16',
          borderBottom: '1px solid #1e293b',
          padding: '6px 16px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          fontSize: '12px',
          color: '#cbd5e1',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px' }}>
          <a
            href={ECOSYSTEM_URLS.home}
            style={{ color: '#f8fafc', fontWeight: 700, textDecoration: 'none' }}
          >
            CyberBodha Home
          </a>
          <a
            href={ECOSYSTEM_URLS.socAcademy}
            style={{
              color: '#cbd5e1',
              fontWeight: 600,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
            }}
          >
            <span>SOC Academy</span>
            <ArrowUpRight size={12} />
          </a>
          <a
            href={ECOSYSTEM_URLS.ethicalAcademy}
            aria-current="page"
            style={{
              color: '#38bdf8',
              fontWeight: 700,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <ShieldCheck size={13} />
            <span>Ethical Academy</span>
          </a>
          <a
            href={`${ECOSYSTEM_URLS.home}/courses`}
            style={{ color: '#cbd5e1', fontWeight: 600, textDecoration: 'none' }}
          >
            Courses
          </a>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
          {session?.mode === 'online_authorized' && (
            <button
              type="button"
              onClick={() => void handleSyncNow()}
              style={{
                background: 'rgba(56, 189, 248, 0.14)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                color: '#7dd3fc',
                borderRadius: '6px',
                padding: '2px 8px',
                fontSize: '11px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
              title="Sync IndexedDB progress to CyberBodha cloud"
            >
              <CloudUpload size={12} />
              <span>{syncMessage || 'Sync Progress'}</span>
            </button>
          )}

          {session?.mode === 'offline_leased' && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11px',
                color: '#fde68a',
                background: 'rgba(245, 158, 11, 0.14)',
                border: '1px solid rgba(245, 158, 11, 0.35)',
                borderRadius: '999px',
                padding: '2px 8px',
              }}
              title={
                session.lease
                  ? `ES256-verified offline lease valid until ${new Date(session.lease.exp * 1000).toISOString()}`
                  : 'ES256-verified offline lease active'
              }
            >
              <WifiOff size={11} />
              <span>Offline Lease Active</span>
            </span>
          )}

          <a
            href={`${ECOSYSTEM_URLS.home}/student`}
            style={{
              color: '#e2e8f0',
              fontWeight: 600,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <GraduationCap size={13} color="#38bdf8" />
            <span>My Learning</span>
          </a>

          {session?.authenticated ? (
            <a
              href="/auth/logout"
              style={{
                color: '#fca5a5',
                fontWeight: 700,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <LogOut size={12} />
              <span>Logout</span>
            </a>
          ) : (
            <a
              href={loginHref}
              style={{
                color: '#38bdf8',
                fontWeight: 700,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <LogIn size={12} />
              <span>Login</span>
            </a>
          )}
        </div>
      </nav>

      {session?.mode === 'offline_lease_expired' && (
        <div
          role="alert"
          style={{
            background: '#450a0a',
            borderBottom: '1px solid #991b1b',
            color: '#fecaca',
            padding: '8px 16px',
            fontSize: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Lock size={14} />
            <strong>
              {session.reason === 'lease_expired' || session.reason === 'enrollment_expired'
                ? 'Offline authorization lease expired.'
                : 'Offline authorization lease invalid.'}
            </strong>{' '}
            Reconnect to the internet to re-verify your CEH v13 AI entitlement with{' '}
            <code>auth.cyberbodha.com</code> and sync your IndexedDB progress.
          </span>
          <a
            href="/auth/login?returnTo=%2F"
            style={{ color: '#fff', fontWeight: 700, textDecoration: 'underline' }}
          >
            Reconnect &amp; Verify
          </a>
        </div>
      )}
    </>
  );
};
