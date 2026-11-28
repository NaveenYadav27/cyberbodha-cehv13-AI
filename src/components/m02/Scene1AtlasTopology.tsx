import React from 'react';
import { ArrowUpRight, Building2, CheckCircle2, Globe, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PilotLanguage } from '../../types/module01Pilot';
import { M02OrgPresetId } from '../../types/module02Visual';
import { M02_ORG_PRESETS } from '../../data/module02SubtopicsData';

export interface AtlasTopologyNode {
  id: string;
  label: string;
  shortLabel: string;
  boundary: 'passive' | 'perimeter' | 'out-of-scope';
  x: number;
  y: number;
  analogy: string;
  whatItExposes: string;
  whyReconMatters: string;
}

export const ATLAS_TOPOLOGY_NODES: AtlasTopologyNode[] = [
  {
    id: 'asset-search',
    label: 'Public Search Index & Cached Docs',
    shortLabel: 'Search Index',
    boundary: 'passive',
    x: 340,
    y: 52,
    analogy: 'Checking public library archives — zero footprints left on the building itself.',
    whatItExposes: 'Cached PDFs, spreadsheets, legacy URLs, author metadata, and forgotten directory indexes.',
    whyReconMatters: 'Reveals internal naming schemes and accidental disclosures with zero packets sent to target servers.',
  },
  {
    id: 'asset-hiring',
    label: 'Job Boards, PR & Code Metadata',
    shortLabel: 'Hiring & PR',
    boundary: 'passive',
    x: 600,
    y: 52,
    analogy: 'Reading public job postings on a bulletin board to learn what equipment the team runs.',
    whatItExposes: 'Cloud providers, SIEM tools, VPN vendors, identity platforms, and organizational roles.',
    whyReconMatters: 'Maps technology stack and key security teams passively before any technical verification.',
  },
  {
    id: 'asset-web',
    label: 'Primary Corporate Web Portal',
    shortLabel: 'Corporate Web',
    boundary: 'perimeter',
    x: 340,
    y: 155,
    analogy: 'Walking past the main glass lobby to see the reception desk layout and signage.',
    whatItExposes: 'Public subdomains, CMS hints, robots.txt entries, HTTP headers, and login entry points.',
    whyReconMatters: 'Defines the authorized public baseline so analysts can separate expected apps from forgotten ones.',
  },
  {
    id: 'asset-staging',
    label: 'Staging & UAT Subdomains',
    shortLabel: 'Staging / UAT',
    boundary: 'perimeter',
    x: 600,
    y: 155,
    analogy: 'A side construction entrance left unlocked and listed on a public street map.',
    whatItExposes: 'Pre-production portals, verbose error pages, debug endpoints, and weaker access controls.',
    whyReconMatters: 'High-value defensive audit target — staging systems often lag behind production hardening.',
  },
  {
    id: 'asset-vpn',
    label: 'Edge Remote-Access VPN Gateway',
    shortLabel: 'Edge VPN',
    boundary: 'perimeter',
    x: 340,
    y: 256,
    analogy: 'Spotting the employee keycard entrance and reading the lock manufacturer logo from the sidewalk.',
    whatItExposes: 'VPN hostnames, vendor UI fingerprints, TLS certificate SANs, and exposed perimeter IPs.',
    whyReconMatters: 'Perimeter VPNs require urgent MFA, patching, and banner hygiene — discovered passively without brute force.',
  },
  {
    id: 'asset-cdn',
    label: 'Third-Party Vendor / CDN Edge',
    shortLabel: 'Vendor CDN (Out)',
    boundary: 'out-of-scope',
    x: 600,
    y: 256,
    analogy: 'The neighboring bank next door — clearly outside your signed inspection contract.',
    whatItExposes: 'Shared multi-tenant provider infrastructure owned by an external third party.',
    whyReconMatters: 'MUST BE BLOCKED at the Scope Gate. Touching third-party infrastructure violates Rules of Engagement.',
  },
];

interface Props {
  language: PilotLanguage;
  selectedPreset: M02OrgPresetId;
  onSelectPreset: (preset: M02OrgPresetId) => void;
  selectedNodeId: string;
  inspectedNodeIds: string[];
  onInspectNode: (nodeId: string) => void;
  onJumpToScopeGate: () => void;
}

export const Scene1AtlasTopology: React.FC<Props> = ({
  language,
  selectedPreset,
  onSelectPreset,
  selectedNodeId,
  inspectedNodeIds,
  onInspectNode,
  onJumpToScopeGate,
}) => {
  const preset = M02_ORG_PRESETS.find((p) => p.id === selectedPreset) || M02_ORG_PRESETS[0];
  const activeNode =
    ATLAS_TOPOLOGY_NODES.find((n) => n.id === selectedNodeId) || ATLAS_TOPOLOGY_NODES[0];

  const getBoundaryStyle = (b: AtlasTopologyNode['boundary']) => {
    if (b === 'passive') {
      return {
        stroke: '#059669',
        fill: '#ecfdf5',
        badgeClass: 'cb-badge-green',
        label: 'Passive OSINT (0 Target Packets)',
      };
    }
    if (b === 'perimeter') {
      return {
        stroke: '#2563eb',
        fill: '#eff6ff',
        badgeClass: 'cb-badge-blue',
        label: 'Authorized Target Perimeter',
      };
    }
    return {
      stroke: '#dc2626',
      fill: '#fef2f2',
      badgeClass: 'cb-badge-red',
      label: 'Out-of-Scope (Blocked by RoE)',
    };
  };

  const activeStyle = getBoundaryStyle(activeNode.boundary);

  return (
    <div className="cb-stack cb-m01-scene-enter">
      {/* Organization Scenario Preset Switcher (Mirrors Module 01 Scene 1) */}
      <div className="cb-card cb-stack-sm" style={{ background: '#f8fbff' }}>
        <div className="cb-between">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Building2 size={16} color="#1d4ed8" />
            <strong style={{ fontSize: 14, color: 'var(--navy-950)' }}>
              Organization Scenario: {preset.orgName}
            </strong>
            <span className="cb-badge cb-badge-blue" style={{ fontSize: 10.5 }}>
              {preset.domain} • {preset.authorizedIp}
            </span>
          </div>
          <span className="cb-badge cb-badge-green">
            {inspectedNodeIds.length}/{ATLAS_TOPOLOGY_NODES.length} Surface Nodes Inspected
          </span>
        </div>

        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          {preset.summary[language]}
        </p>

        <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)' }}>
            Switch Organization:
          </span>
          {M02_ORG_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`cb-btn cb-btn-sm ${p.id === selectedPreset ? 'cb-btn-primary' : ''}`}
              onClick={() => onSelectPreset(p.id)}
            >
              {p.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Animated SVG Attack-Surface Topology Diagram */}
      <div className="cb-card cb-stack-sm">
        <div className="cb-between">
          <div>
            <strong style={{ fontSize: 13.5, color: 'var(--navy-950)' }}>
              Interactive External Attack-Surface Topology — Click any node to inspect
            </strong>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              Animated flows distinguish Passive OSINT (green) vs Authorized Perimeter (blue) vs Out-of-Scope Blocked (red)
            </div>
          </div>
          <span className="cb-badge cb-badge-supp">Conceptual Map</span>
        </div>

        <div
          style={{
            background: 'linear-gradient(180deg, #f8fafc 0%, #eff6ff 100%)',
            border: '1px solid var(--border-light)',
            borderRadius: 10,
            padding: 8,
            overflow: 'hidden',
          }}
        >
          <svg
            viewBox="0 0 760 310"
            style={{ width: '100%', height: 'auto', display: 'block' }}
            role="img"
            aria-label={`External attack surface topology for ${preset.orgName}`}
          >
            <defs>
              <marker id="m02-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669" />
              </marker>
              <marker id="m02-arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb" />
              </marker>
              <marker id="m02-arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626" />
              </marker>
            </defs>

            {/* Zone Background Frames */}
            <rect x="242" y="14" width="498" height="84" rx="10" fill="#ecfdf5" stroke="#a7f3d0" strokeDasharray="4 4" />
            <text x="254" y="29" fontSize="10" fontWeight="700" fill="#047857">
              PASSIVE THIRD-PARTY OSINT ZONE (ZERO PACKETS TO TARGET)
            </text>

            <rect x="242" y="110" width="498" height="186" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeDasharray="4 4" />
            <text x="254" y="125" fontSize="10" fontWeight="700" fill="#1e3a8a">
              TARGET PERIMETER ({preset.domain.toUpperCase()}) &amp; SCOPE BOUNDARY
            </text>

            {/* Analyst Origin Node */}
            <rect x="18" y="114" width="166" height="82" rx="12" fill="#0f172a" stroke="#1d4ed8" strokeWidth="2.2" />
            <text x="101" y="142" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
              Authorized Analyst
            </text>
            <text x="101" y="160" textAnchor="middle" fontSize="10" fill="#93c5fd">
              Written Scope Gate Active
            </text>
            <text x="101" y="178" textAnchor="middle" fontSize="9.5" fill="#86efac">
              Target: {preset.domain}
            </text>

            {/* Animated Connection Lines from Analyst to Each Asset Node */}
            {ATLAS_TOPOLOGY_NODES.map((node) => {
              const st = getBoundaryStyle(node.boundary);
              const isSelected = node.id === activeNode.id;
              const startX = 184;
              const startY = 155;
              const endX = node.x - 86;
              const endY = node.y;
              const midX = (startX + endX) / 2;
              const pathD = `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;
              const marker =
                node.boundary === 'passive'
                  ? 'url(#m02-arr-green)'
                  : node.boundary === 'perimeter'
                  ? 'url(#m02-arr-blue)'
                  : 'url(#m02-arr-red)';
              return (
                <g key={`edge-${node.id}`}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={st.stroke}
                    strokeWidth={isSelected ? 2.6 : 1.5}
                    strokeDasharray={node.boundary === 'out-of-scope' ? '5 5' : node.boundary === 'passive' ? '6 3' : undefined}
                    opacity={isSelected ? 1 : 0.55}
                    markerEnd={marker}
                  />
                  {isSelected && node.boundary !== 'out-of-scope' && (
                    <circle r="4" fill={st.stroke}>
                      <animateMotion dur="2.1s" repeatCount="indefinite" path={pathD} />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Interactive Clickable Surface Nodes */}
            {ATLAS_TOPOLOGY_NODES.map((node) => {
              const st = getBoundaryStyle(node.boundary);
              const isSelected = node.id === activeNode.id;
              const isInspected = inspectedNodeIds.includes(node.id);
              return (
                <g
                  key={node.id}
                  onClick={() => onInspectNode(node.id)}
                  style={{ cursor: 'pointer' }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${node.label}`}
                >
                  <rect
                    x={node.x - 86}
                    y={node.y - 24}
                    width="172"
                    height="48"
                    rx="9"
                    fill={isSelected ? '#ffffff' : st.fill}
                    stroke={st.stroke}
                    strokeWidth={isSelected ? 2.8 : 1.5}
                  />
                  <text
                    x={node.x}
                    y={node.y - 3}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="800"
                    fill="#0f172a"
                  >
                    {node.shortLabel}
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 13}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fill={st.stroke}
                  >
                    {node.boundary === 'passive'
                      ? 'Passive OSINT'
                      : node.boundary === 'perimeter'
                      ? 'In-Scope Asset'
                      : 'BLOCKED (Out of Scope)'}
                  </text>
                  {isInspected && (
                    <circle cx={node.x + 74} cy={node.y - 14} r="6.5" fill="#059669" />
                  )}
                  {isInspected && (
                    <text x={node.x + 74} y={node.y - 10.5} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff">
                      ✓
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Accessible Quick-Select Node Pills */}
        <div className="cb-row" style={{ gap: 6, flexWrap: 'wrap' }}>
          {ATLAS_TOPOLOGY_NODES.map((n) => {
            const inspected = inspectedNodeIds.includes(n.id);
            const active = activeNode.id === n.id;
            return (
              <button
                key={n.id}
                type="button"
                className={`cb-btn cb-btn-sm ${active ? 'cb-btn-primary' : ''}`}
                onClick={() => onInspectNode(n.id)}
              >
                {inspected ? <CheckCircle2 size={12} color={active ? '#ffffff' : '#059669'} /> : <Globe size={12} />}
                {n.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Component Inspector Card */}
      <div
        className="cb-card cb-stack-sm"
        style={{
          borderLeft: `4px solid ${activeStyle.stroke}`,
          background: '#ffffff',
        }}
      >
        <div className="cb-between">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {activeNode.boundary === 'out-of-scope' ? (
              <ShieldAlert size={16} color="#dc2626" />
            ) : activeNode.boundary === 'passive' ? (
              <ShieldCheck size={16} color="#059669" />
            ) : (
              <Lock size={16} color="#2563eb" />
            )}
            <strong style={{ fontSize: 15, color: 'var(--navy-950)' }}>{activeNode.label}</strong>
            <span className={`cb-badge ${activeStyle.badgeClass}`}>{activeStyle.label}</span>
          </div>
          <button
            type="button"
            className="cb-btn cb-btn-sm cb-btn-blue"
            onClick={onJumpToScopeGate}
          >
            Test in Scope Gate (Scene 2) <ArrowUpRight size={13} />
          </button>
        </div>

        <div className="cb-grid-2">
          <div style={{ background: '#f8fafc', borderRadius: 8, padding: 10 }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 3 }}>
              WHAT {preset.orgName.toUpperCase()} EXPOSES HERE
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.5 }}>
              {preset.assetHighlights[activeNode.id] || activeNode.whatItExposes}
            </div>
          </div>

          <div style={{ background: '#f8fafc', borderRadius: 8, padding: 10 }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 3 }}>
              WHY RECONNAISSANCE MATTERS HERE
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.5 }}>
              {activeNode.whyReconMatters}
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', background: '#eff6ff', borderRadius: 8, padding: '8px 10px' }}>
          <strong>Daily-Life Analogy:</strong> {activeNode.analogy}
        </div>
      </div>
    </div>
  );
};
