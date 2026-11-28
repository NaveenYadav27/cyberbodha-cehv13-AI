import React, { useState } from 'react';
import { Building2, CheckCircle2, Info, Shield, Sparkles } from 'lucide-react';
import {
  OrgScenarioConfig,
  OrgScenarioPresetId,
  PilotLanguage,
} from '../../types/module01Pilot';

interface Props {
  org: OrgScenarioConfig;
  selectedPreset: OrgScenarioPresetId;
  onSelectPreset: (preset: OrgScenarioPresetId) => void;
  language: PilotLanguage;
  inspectedNodes: string[];
  onInspectNode: (nodeId: string) => void;
}

const ORG_PRESET_BUTTONS: { id: OrgScenarioPresetId; label: string }[] = [
  { id: 'university', label: 'University (Default)' },
  { id: 'hospital', label: 'Hospital' },
  { id: 'bank', label: 'Bank' },
  { id: 'company', label: 'Company' },
  { id: 'custom', label: 'Custom Org' },
];

const EDGES: { from: string; to: string; label: string }[] = [
  { from: 'users', to: 'access', label: 'Login' },
  { from: 'access', to: 'apps', label: 'Authorized Session' },
  { from: 'apps', to: 'records', label: 'Read / Write' },
  { from: 'users', to: 'infra', label: 'Network Traffic' },
  { from: 'infra', to: 'services', label: 'Hosts & Routes' },
  { from: 'services', to: 'apps', label: 'Live Operations' },
  { from: 'controls', to: 'records', label: 'Encrypt & Verify' },
  { from: 'controls', to: 'services', label: 'Protect Uptime' },
  { from: 'controls', to: 'access', label: 'Enforce Policy' },
];

export const Scene1OrganizationMap: React.FC<Props> = ({
  org,
  selectedPreset,
  onSelectPreset,
  language,
  inspectedNodes,
  onInspectNode,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(org.nodes[0]?.id || 'users');
  const activeNode = org.nodes.find((n) => n.id === selectedNodeId) || org.nodes[0];

  const handleSelectNode = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    onInspectNode(nodeId);
  };

  const getCoords = (id: string) => {
    const found = org.nodes.find((n) => n.id === id);
    return found ? { x: found.x, y: found.y } : { x: 100, y: 100 };
  };

  const pillarBadgeColor = (p: string) =>
    p === 'confidentiality'
      ? 'cb-badge-blue'
      : p === 'integrity'
      ? 'cb-badge-green'
      : 'cb-badge-amber';

  return (
    <div className="cb-stack cb-m01-scene-enter">
      {/* Configurable Organization Switcher */}
      <div className="cb-card-blue">
        <div className="cb-between" style={{ marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Building2 size={16} color="#1d4ed8" />
            <strong style={{ color: 'var(--navy-950)', fontSize: 13.5 }}>
              Organization Scenario: {org.name}
            </strong>
          </div>
          <span className="cb-badge cb-badge-blue">
            {inspectedNodes.length}/{org.nodes.length} Components Inspected
          </span>
        </div>

        <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--text-secondary)' }}>
          {org.introStory[language]}
        </p>

        <div className="cb-row" style={{ gap: 6 }}>
          <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--navy-800)' }}>
            Switch Organization:
          </span>
          {ORG_PRESET_BUTTONS.map((btn) => (
            <button
              key={btn.id}
              type="button"
              className={`cb-btn cb-btn-sm ${selectedPreset === btn.id ? 'cb-btn-primary' : ''}`}
              onClick={() => onSelectPreset(btn.id)}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Animated Organization Topology */}
      <div className="cb-card" style={{ padding: 14 }}>
        <div className="cb-between" style={{ marginBottom: 8 }}>
          <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--navy-900)' }}>
            Interactive Digital Ecosystem — Click any component to inspect
          </div>
          <span className="cb-muted">Animated lines represent live data &amp; control flows</span>
        </div>

        <div className="cb-svg-canvas">
          <svg
            viewBox="0 0 770 330"
            width="100%"
            style={{ display: 'block', minHeight: 270 }}
            role="img"
            aria-label={`${org.name} interactive information security environment`}
          >
            <defs>
              <linearGradient id="cbNodeSelected" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1e40af" />
                <stop offset="100%" stopColor="#0f2544" />
              </linearGradient>
              <marker
                id="cbArrowBlue"
                markerWidth="8"
                markerHeight="8"
                refX="6"
                refY="3"
                orient="auto"
              >
                <path d="M0,0 L0,6 L7,3 z" fill="#2563eb" />
              </marker>
            </defs>

            {/* Subtle Environment Zone Backdrop */}
            <rect
              x="16"
              y="18"
              width="738"
              height="294"
              rx="14"
              fill="#ffffff"
              stroke="#dbe4f0"
              strokeWidth="1.2"
            />
            <text x="32" y="40" fontSize="11" fontWeight="700" fill="#5c708a">
              {org.name.toUpperCase()} — CONNECTED INFORMATION ENVIRONMENT
            </text>

            {/* Animated Connection Edges */}
            {EDGES.map((edge, idx) => {
              const a = getCoords(edge.from);
              const b = getCoords(edge.to);
              const connectedToSelected =
                edge.from === selectedNodeId || edge.to === selectedNodeId;
              const midX = (a.x + b.x) / 2;
              const midY = (a.y + b.y) / 2;
              return (
                <g key={idx}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={connectedToSelected ? '#2563eb' : '#cbd5e1'}
                    strokeWidth={connectedToSelected ? 2.5 : 1.5}
                    className={connectedToSelected ? 'cb-svg-flow' : undefined}
                  />
                  {connectedToSelected && (
                    <g>
                      <rect
                        x={midX - 42}
                        y={midY - 10}
                        width="84"
                        height="18"
                        rx="9"
                        fill="#eff6ff"
                        stroke="#93c5fd"
                      />
                      <text
                        x={midX}
                        y={midY + 2}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="700"
                        fill="#1e40af"
                      >
                        {edge.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Interactive 7 Nodes */}
            {org.nodes.map((node) => {
              const isSelected = node.id === selectedNodeId;
              const isInspected = inspectedNodes.includes(node.id);
              const isControl = node.category === 'controls';
              const boxW = 152;
              const boxH = 62;
              const x = node.x - boxW / 2;
              const y = node.y - boxH / 2;

              return (
                <g
                  key={node.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleSelectNode(node.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${node.label}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectNode(node.id);
                    }
                  }}
                >
                  {isSelected && (
                    <rect
                      x={x - 4}
                      y={y - 4}
                      width={boxW + 8}
                      height={boxH + 8}
                      rx="12"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2"
                      className="cb-svg-pulse"
                    />
                  )}
                  <rect
                    x={x}
                    y={y}
                    width={boxW}
                    height={boxH}
                    rx="10"
                    fill={
                      isSelected
                        ? 'url(#cbNodeSelected)'
                        : isControl
                        ? '#ecfdf5'
                        : isInspected
                        ? '#eff6ff'
                        : '#ffffff'
                    }
                    stroke={
                      isSelected
                        ? '#1d4ed8'
                        : isControl
                        ? '#059669'
                        : isInspected
                        ? '#60a5fa'
                        : '#bfd0e6'
                    }
                    strokeWidth={isSelected ? 2 : 1.4}
                  />
                  <text
                    x={node.x}
                    y={node.y - 7}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="700"
                    fill={isSelected ? '#ffffff' : '#0f1f38'}
                  >
                    {node.label}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 11}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill={isSelected ? '#bfdbfe' : '#475569'}
                  >
                    {node.roleLabel}
                  </text>
                  {isInspected && (
                    <circle
                      cx={x + boxW - 11}
                      cy={y + 11}
                      r="6"
                      fill={isSelected ? '#34d399' : '#059669'}
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Accessible Quick-Select Strip for Touch / Keyboard */}
        <div className="cb-row" style={{ marginTop: 10, gap: 6 }}>
          {org.nodes.map((node) => {
            const active = node.id === selectedNodeId;
            const seen = inspectedNodes.includes(node.id);
            return (
              <button
                key={node.id}
                type="button"
                className={`cb-btn cb-btn-sm ${active ? 'cb-btn-blue' : ''}`}
                onClick={() => handleSelectNode(node.id)}
              >
                {seen && <CheckCircle2 size={12} />}
                {node.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Component Inspector */}
      {activeNode && (
        <div className="cb-card" style={{ borderLeft: '4px solid var(--blue-600)' }}>
          <div className="cb-between" style={{ marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Shield size={16} color="#1d4ed8" />
              <strong style={{ fontSize: 15, color: 'var(--navy-950)' }}>
                {activeNode.label}
              </strong>
              <span className="cb-muted">({activeNode.roleLabel})</span>
            </div>
            <div className="cb-row" style={{ gap: 5 }}>
              {activeNode.ciaRelevance.map((p) => (
                <span key={p} className={`cb-badge ${pillarBadgeColor(p)}`}>
                  {p.toUpperCase()}
                </span>
              ))}
            </div>
          </div>

          <div className="cb-grid-2">
            <div style={{ background: '#f8fbff', padding: 11, borderRadius: 8, border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>
                <Info size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                WHAT THIS COMPONENT CONTAINS
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>
                {activeNode.assetExample[language]}
              </div>
            </div>

            <div style={{ background: '#f8fbff', padding: 11, borderRadius: 8, border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4 }}>
                <Sparkles size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                WHY INFORMATION SECURITY MATTERS HERE
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>
                {activeNode.whySecurityMatters[language]}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
