import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Maximize2,
  Monitor,
  PowerOff,
  RefreshCw,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import { requestVmConsoleGrant } from '../../services/liveLabApi';

interface Props {
  vmid: number;
  vmName: string;
  role: 'admin' | 'student';
  sessionExpiresAt?: string | null;
  onClose: () => void;
  onSessionTerminated?: (reason: string) => void;
}

type ConsoleState = 'connecting' | 'connected' | 'disconnected' | 'error';

export const NoVncConsolePanel: React.FC<Props> = ({
  vmid,
  vmName,
  role,
  sessionExpiresAt,
  onClose,
  onSessionTerminated,
}) => {
  const screenRef = useRef<HTMLDivElement | null>(null);
  const rfbRef = useRef<{
    disconnect: () => void;
    sendCtrlAltDel: () => void;
    scaleViewport: boolean;
    focus: () => void;
  } | null>(null);

  const [status, setStatus] = useState<ConsoleState>('connecting');
  const [statusText, setStatusText] = useState('Requesting single-use authenticated console grant…');
  const [scaleViewport, setScaleViewport] = useState(true);
  const [connectAttempt, setConnectAttempt] = useState(0);

  const disconnectRfb = useCallback(() => {
    if (rfbRef.current) {
      try {
        rfbRef.current.disconnect();
      } catch {
        // ignore cleanup errors
      }
      rfbRef.current = null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    disconnectRfb();
    setStatus('connecting');
    setStatusText('Requesting single-use authenticated console grant…');

    (async () => {
      try {
        const grant = await requestVmConsoleGrant(vmid);
        if (cancelled) return;

        setStatusText('Loading noVNC RFB client & opening same-origin WebSocket…');
        const { default: RFB } = await import('@novnc/novnc');
        if (cancelled || !screenRef.current) return;

        // Clear any leftover canvas children before creating a fresh RFB session
        screenRef.current.innerHTML = '';

        const wsScheme = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${wsScheme}//${window.location.host}${grant.wsPath}`;

        const rfb = new RFB(screenRef.current, wsUrl, {
          credentials: { password: grant.rfbPassword },
          wsProtocols: ['binary'],
          shared: true,
        });
        rfb.scaleViewport = scaleViewport;
        rfb.resizeSession = false;
        rfb.background = '#0b1220';

        rfb.addEventListener('connect', () => {
          if (cancelled) return;
          setStatus('connected');
          setStatusText(`Connected to VM ${vmid} (${vmName}) via authenticated same-origin WebSocket proxy.`);
          try {
            rfb.focus();
          } catch {
            // ignore focus errors
          }
        });

        rfb.addEventListener('disconnect', (ev) => {
          if (cancelled) return;
          const clean = Boolean(ev?.detail?.clean);
          setStatus('disconnected');
          const msg = clean
            ? 'Console disconnected cleanly.'
            : 'Console disconnected (session may have expired, been revoked, or VM stopped).';
          setStatusText(msg);
          if (!clean && onSessionTerminated) {
            onSessionTerminated(msg);
          }
        });

        rfb.addEventListener('securityfailure', (ev) => {
          if (cancelled) return;
          const reason = String(ev?.detail?.reason || 'RFB authentication rejected');
          setStatus('error');
          setStatusText(`RFB security failure: ${reason}`);
        });

        rfbRef.current = rfb;
      } catch (err) {
        if (cancelled) return;
        setStatus('error');
        setStatusText(
          err instanceof Error
            ? err.message
            : 'Unable to open authenticated noVNC console. Verify VM is running and session is valid.'
        );
      }
    })();

    return () => {
      cancelled = true;
      disconnectRfb();
    };
  }, [vmid, vmName, connectAttempt, disconnectRfb, onSessionTerminated]);

  useEffect(() => {
    if (rfbRef.current) {
      rfbRef.current.scaleViewport = scaleViewport;
    }
  }, [scaleViewport]);

  const handleFullscreen = () => {
    const el = screenRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div
      className="cb-card cb-stack-sm"
      style={{
        border: '2px solid #1d4ed8',
        background: '#0f172a',
        color: '#e2e8f0',
        padding: 12,
      }}
      data-testid="novnc-console-panel"
    >
      {/* Console Toolbar */}
      <div className="cb-between" style={{ gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Monitor size={16} color="#60a5fa" />
          <strong style={{ fontSize: 14.5, color: '#ffffff' }}>
            Live noVNC Console — {vmName} (VM {vmid})
          </strong>
          <span
            className={`cb-badge ${
              status === 'connected'
                ? 'cb-badge-green'
                : status === 'error'
                ? 'cb-badge-red'
                : 'cb-badge-amber'
            }`}
          >
            {status === 'connected' ? (
              <>
                <CheckCircle2 size={11} /> Live RFB Connected
              </>
            ) : status === 'connecting' ? (
              'Connecting…'
            ) : status === 'error' ? (
              <>
                <AlertTriangle size={11} /> Connection Error
              </>
            ) : (
              'Disconnected'
            )}
          </span>
          <span className="cb-badge cb-badge-blue">
            <ShieldCheck size={11} /> Role: {role === 'admin' ? 'Admin' : 'Scoped Learner'}
          </span>
        </div>

        <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap' }}>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 12,
              color: '#cbd5e1',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={scaleViewport}
              onChange={(e) => setScaleViewport(e.target.checked)}
            />
            Fit to panel
          </label>
          <button
            type="button"
            className="cb-btn cb-btn-sm"
            disabled={status !== 'connected'}
            onClick={() => rfbRef.current?.sendCtrlAltDel()}
            title="Send Ctrl+Alt+Del inside this VM console"
          >
            <Terminal size={12} /> Ctrl+Alt+Del
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-sm"
            disabled={status !== 'connected'}
            onClick={handleFullscreen}
          >
            <Maximize2 size={12} /> Fullscreen
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-sm"
            onClick={() => setConnectAttempt((n) => n + 1)}
          >
            <RefreshCw size={12} /> Reconnect
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-sm"
            style={{ background: '#7f1d1d', color: '#ffffff', borderColor: '#991b1b' }}
            onClick={() => {
              disconnectRfb();
              onClose();
            }}
          >
            <PowerOff size={12} /> Close Console
          </button>
        </div>
      </div>

      {/* Live Status Bar */}
      <div
        style={{
          fontSize: 12,
          color: status === 'error' ? '#fca5a5' : status === 'connected' ? '#86efac' : '#cbd5e1',
          background: '#1e293b',
          borderRadius: 8,
          padding: '6px 10px',
          display: 'flex',
          justifyContent: 'space-between',
          gap: 8,
          flexWrap: 'wrap',
        }}
        role="status"
      >
        <span>{statusText}</span>
        {sessionExpiresAt && (
          <span style={{ color: '#94a3b8' }}>
            Session expires: {new Date(sessionExpiresAt).toLocaleString()}
          </span>
        )}
      </div>

      {/* noVNC RFB Canvas Viewport */}
      <div
        ref={screenRef}
        style={{
          width: '100%',
          height: 520,
          minHeight: 360,
          background: '#020617',
          borderRadius: 8,
          border: '1px solid #334155',
          overflow: 'hidden',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        aria-label={`noVNC display canvas for VM ${vmid}`}
      >
        {status !== 'connected' && (
          <div style={{ textAlign: 'center', padding: 20, color: '#94a3b8', fontSize: 13 }}>
            {status === 'connecting'
              ? `Establishing authenticated WebSocket tunnel to VM ${vmid} (${vmName})…`
              : statusText}
          </div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 11.5,
          color: '#94a3b8',
          flexWrap: 'wrap',
          gap: 6,
        }}
      >
        <span>
          Same-origin WebSocket proxy (<code>/api/lab/vms/{vmid}/console-ws</code>) • Proxmox API token stays
          strictly server-side • Console activity is recorded in the server audit log.
        </span>
        <button
          type="button"
          className="cb-btn cb-btn-sm cb-btn-ghost"
          style={{ color: '#cbd5e1' }}
          onClick={() => {
            disconnectRfb();
            onClose();
          }}
        >
          <X size={12} /> Minimize
        </button>
      </div>
    </div>
  );
};
