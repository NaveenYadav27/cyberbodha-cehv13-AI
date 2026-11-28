import React, { useState } from 'react';
import { CheckCircle2, ShieldAlert, ShieldCheck, ShieldOff } from 'lucide-react';
import { SECTION01_SCOPE_ACTIONS, ScopeGateAction } from '../../data/module02Section0102Data';

export const Section01ScopeGateVisual: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(SECTION01_SCOPE_ACTIONS[0].id);
  const action: ScopeGateAction =
    SECTION01_SCOPE_ACTIONS.find((a) => a.id === selectedId) || SECTION01_SCOPE_ACTIONS[0];

  const isPassive = action.classification === 'passive_in_scope';
  const isActive = action.classification === 'active_in_scope';
  const isBlocked = action.classification === 'out_of_scope';

  const color = isBlocked ? '#dc2626' : isActive ? '#d97706' : '#059669';
  const softBg = isBlocked ? '#fef2f2' : isActive ? '#fffbeb' : '#ecfdf5';

  return (
    <div className="cb-card cb-stack-sm" style={{ borderLeft: `4px solid ${color}` }}>
      <div className="cb-between">
        <div>
          <span className="cb-badge cb-badge-blue">SECTION 01 VISUAL LAB — CONCEPTUAL</span>
          <h4 style={{ margin: '4px 0 0', fontSize: 15, color: 'var(--navy-950)' }}>
            Interactive Scope &amp; Passive vs. Active Footprinting Gate
          </h4>
        </div>
        <span className={`cb-badge ${isBlocked ? 'cb-badge-red' : isActive ? 'cb-badge-amber' : 'cb-badge-green'}`}>
          {isBlocked ? 'OUT OF SCOPE — BLOCKED' : isActive ? 'ACTIVE — IN SCOPE' : 'PASSIVE — IN SCOPE'}
        </span>
      </div>

      <div className="cb-row" style={{ gap: 6 }}>
        {SECTION01_SCOPE_ACTIONS.map((a) => (
          <button
            key={a.id}
            type="button"
            className={`cb-btn cb-btn-sm ${selectedId === a.id ? 'cb-btn-primary' : ''}`}
            onClick={() => setSelectedId(a.id)}
          >
            {a.label}
          </button>
        ))}
      </div>

      <div className="cb-svg-canvas" style={{ padding: 8 }}>
        <svg viewBox="0 0 740 150" width="100%" style={{ display: 'block', minHeight: 132 }} role="img" aria-label="Passive vs Active Footprinting Scope Gate">
          {/* Analyst */}
          <rect x="18" y="34" width="142" height="72" rx="9" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.8" />
          <text x="89" y="58" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f1f38">Ethical Analyst</text>
          <text x="89" y="76" textAnchor="middle" fontSize="9.2" fill="#475569">CB-RECON-01</text>
          <text x="89" y="93" textAnchor="middle" fontSize="8.8" fill="#1d4ed8">Scope Check First</text>

          {/* Line to Scope Gate */}
          <line x1="160" y1="70" x2="224" y2="70" stroke={color} strokeWidth="3" className="cb-svg-flow-fast" />

          {/* Written RoE Scope Gate */}
          <rect x="224" y="26" width="166" height="88" rx="9" fill={softBg} stroke={color} strokeWidth="2.2" />
          <text x="307" y="49" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0f1f38">Written RoE Gate</text>
          <text x="307" y="68" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={color}>
            {isBlocked ? 'DENIED (OUT OF SCOPE)' : isActive ? 'PERMITTED (ACTIVE)' : 'PERMITTED (PASSIVE)'}
          </text>
          <text x="307" y="88" textAnchor="middle" fontSize="8.5" fill="#475569">
            Allowed: atlasmeridian.example
          </text>
          <text x="307" y="102" textAnchor="middle" fontSize="8.5" fill="#475569">
            CIDR: 198.51.100.0/24
          </text>

          {/* Branch 1: Third-Party Public Cache (Top Right) */}
          <line
            x1="390"
            y1="52"
            x2="480"
            y2="38"
            stroke={isPassive ? '#059669' : '#cbd5e1'}
            strokeWidth={isPassive ? 3 : 1.6}
            className={isPassive ? 'cb-svg-flow-fast' : undefined}
          />
          <rect
            x="480"
            y="10"
            width="242"
            height="54"
            rx="8"
            fill={isPassive ? '#ecfdf5' : '#ffffff'}
            stroke={isPassive ? '#059669' : '#cbd5e1'}
            strokeWidth={isPassive ? 2 : 1.4}
          />
          <text x="601" y="31" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0f1f38">
            Public Search / Shodan Cache
          </text>
          <text x="601" y="48" textAnchor="middle" fontSize="9" fontWeight="700" fill={isPassive ? '#047857' : '#64748b'}>
            Zero direct packets to Atlas servers
          </text>

          {/* Branch 2: Target Infrastructure (Bottom Right) */}
          <line
            x1="390"
            y1="88"
            x2="480"
            y2="104"
            stroke={isActive ? '#d97706' : isBlocked ? '#dc2626' : '#cbd5e1'}
            strokeWidth={isActive || isBlocked ? 3 : 1.6}
            strokeDasharray={isBlocked ? '4 4' : undefined}
            className={isActive ? 'cb-svg-flow-fast' : undefined}
          />
          <rect
            x="480"
            y="78"
            width="242"
            height="58"
            rx="8"
            fill={isActive ? '#fffbeb' : isBlocked ? '#fef2f2' : '#ffffff'}
            stroke={isActive ? '#d97706' : isBlocked ? '#dc2626' : '#cbd5e1'}
            strokeWidth={isActive || isBlocked ? 2 : 1.4}
          />
          <text x="601" y="100" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0f1f38">
            {isBlocked ? 'Third-Party Vendor / CDN (203.0.113.50)' : 'Atlas Meridian Authoritative Servers'}
          </text>
          <text x="601" y="118" textAnchor="middle" fontSize="9" fontWeight="700" fill={isBlocked ? '#dc2626' : isActive ? '#b45309' : '#64748b'}>
            {isBlocked ? 'BLOCKED — Unauthorized External Asset' : isActive ? 'Direct authorized query (logged on target)' : 'Untouched during passive collection'}
          </text>
        </svg>
      </div>

      <div
        className={isBlocked ? 'cb-card-alert' : isActive ? 'cb-card-amber' : 'cb-card-green'}
        style={{ padding: '9px 12px', fontSize: 12.5 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 3 }}>
          {isBlocked ? <ShieldOff size={15} /> : isActive ? <ShieldAlert size={15} /> : <ShieldCheck size={15} />}
          <span className="cb-mono">{action.commandOrAction}</span>
        </div>
        <div>
          <strong>Target Exposure:</strong> {action.targetTouches}. {action.explanation}
        </div>
      </div>

      <div className="cb-muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <CheckCircle2 size={13} color="#059669" />
        Every Section 02 tool below enforces this exact Atlas Meridian (`atlasmeridian.example` &amp; `198.51.100.0/24`) authorization boundary.
      </div>
    </div>
  );
};
