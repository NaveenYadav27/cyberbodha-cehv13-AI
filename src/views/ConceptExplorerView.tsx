import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, FlaskConical, Play, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CONCEPT_CATALOG,
  DNS_COMPONENTS,
  DNS_RECORD_SPECS,
  DnsComponentNode,
  DnsRecordSpec,
} from '../data/dnsConceptData';
import { LAB06_ROUTE_HOPS, LAB07_EMAILS } from '../data/labsData';

const ORG_NODES = [
  { id: 'org', label: 'Atlas Meridian Systems', type: 'Organization', scope: 'In Scope', x: 350, y: 40, detail: 'Legal entity HQ Austin TX / Dublin IE. Authorized target for CB-RECON-01.' },
  { id: 'dom1', label: 'atlasmeridian.example', type: 'Primary Domain', scope: 'In Scope', x: 140, y: 145, detail: 'Registered 2018, EPP locked, DNSSEC signed. Primary external web & mail domain.' },
  { id: 'dom2', label: 'atlas-dev.example', type: 'Secondary Domain', scope: 'In Scope', x: 350, y: 145, detail: 'Developer sandbox domain sharing authoritative NS with primary domain (DNSSEC unsigned).' },
  { id: 'cidr', label: '198.51.100.0/24 (AS64512)', type: 'Owned CIDR', scope: 'In Scope', x: 560, y: 145, detail: 'Direct client perimeter block (.14 www, .18 api, .25 smtp, .42 staging, .53 ns1).' },
  { id: 'cdn', label: 'EdgeCDN (CNAME)', type: 'Third-Party CDN', scope: 'Out of Scope (Passive Only)', x: 75, y: 255, detail: 'Hosts portal.atlasmeridian.example via CNAME. Shared multi-tenant IP 203.0.113.50 — NEVER actively probe.' },
  { id: 'mail', label: 'MailGuard (MX/SPF)', type: 'Third-Party Email', scope: 'Out of Scope (Passive Only)', x: 255, y: 255, detail: 'Managed inbound/outbound gateway (mx1/mx2.mailguard.example). Corroborated by MX & case study.' },
  { id: 'nord', label: 'NordData GmbH', type: 'Divested (2024)', scope: 'Prohibited', x: 445, y: 255, detail: 'Sold in Q4 2024 per 2026 corporate filing. Must be excluded from all testing.' },
  { id: 'fake', label: 'atlas-support-verify.example', type: 'Suspected Lookalike', scope: 'Prohibited (Threat Intel)', x: 640, y: 255, detail: '4-day-old external domain on unrelated registrar/NS observed in spoofed invoice sample.' },
];

const WORKFLOW_STAGES = [
  { id: 'st1', num: 1, name: 'Scope', inOut: 'Written RoE → Permitted & Prohibited Asset List', tip: 'Always verify third-party exclusions before the first command.' },
  { id: 'st2', num: 2, name: 'Planning', inOut: 'Objectives → Passive-First Collection Matrix', tip: 'Plan passive lookups before touching any target-facing service.' },
  { id: 'st3', num: 3, name: 'Research', inOut: 'Public Filings/Search → Business & Tech Context', tip: 'Check M&A divestitures and date every archival source.' },
  { id: 'st4', num: 4, name: 'Collection', inOut: 'WHOIS/DNS/Route/Email → Raw Structured Records', tip: 'Record exact queries and timestamps for reproducibility.' },
  { id: 'st5', num: 5, name: 'Correlation', inOut: 'Multi-Source Records → Cross-Verified Facts', tip: 'Require 2 independent signals before marking High confidence.' },
  { id: 'st6', num: 6, name: 'Analysis', inOut: 'Verified Facts → Prioritized Exposure Insights', tip: 'Separate confirmed exposures from assumptions or unverified banners.' },
  { id: 'st7', num: 7, name: 'Evidence', inOut: 'Selected Findings → Tagged EV-### Portfolio', tip: 'Every record needs Source, Interpretation, Confidence, and Limitations.' },
  { id: 'st8', num: 8, name: 'Reporting', inOut: 'Evidence Portfolio → Executive & Tech Report', tip: 'Deliver clear recommendations without unverified speculation.' },
];

export const ConceptExplorerView: React.FC = () => {
  const { state, markConceptExplored, navigate } = useApp();
  const activeConceptId = state.navigation.currentConceptId || 'dns-architecture';
  const activeConcept =
    CONCEPT_CATALOG.find((c) => c.id === activeConceptId) || CONCEPT_CATALOG[0];

  // DNS interactive states
  const [selectedDnsComp, setSelectedDnsComp] = useState<DnsComponentNode['id']>('resolver');
  const [selectedRecordType, setSelectedRecordType] = useState<DnsRecordSpec['type']>('A');
  const [dnsFlowStep, setDnsFlowStep] = useState<number>(0);

  // Org map state
  const [orgScopeFilter, setOrgScopeFilter] = useState<'all' | 'in' | 'out'>('all');
  const [selectedOrgId, setSelectedOrgId] = useState<string>('dom1');

  // Workflow state
  const [selectedWfIdx, setSelectedWfIdx] = useState<number>(0);

  // Network path state
  const [selectedHopNum, setSelectedHopNum] = useState<number>(6);

  // Email flow state
  const [emailScenario, setEmailScenario] = useState<'spoofed' | 'forwarded'>('spoofed');
  const [selectedEmailHop, setSelectedEmailHop] = useState<number>(1);

  // Search builder state
  const [opSite, setOpSite] = useState(true);
  const [opExcludeWww, setOpExcludeWww] = useState(true);
  const [opPdf, setOpPdf] = useState(true);
  const [opLogin, setOpLogin] = useState(false);

  // AI gate state
  const [aiMode, setAiMode] = useState<'ungrounded' | 'grounded'>('ungrounded');

  useEffect(() => {
    markConceptExplored(activeConcept.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConcept.id]);

  const dnsComp = DNS_COMPONENTS.find((c) => c.id === selectedDnsComp) || DNS_COMPONENTS[0];
  const dnsRecord = DNS_RECORD_SPECS[selectedRecordType];
  const orgNode = ORG_NODES.find((n) => n.id === selectedOrgId) || ORG_NODES[0];
  const hopObj = LAB06_ROUTE_HOPS.find((h) => h.hop === selectedHopNum) || LAB06_ROUTE_HOPS[5];
  const emailObj = LAB07_EMAILS.find((e) => e.id === emailScenario) || LAB07_EMAILS[0];

  const builtSearchQuery = [
    opSite ? 'site:atlasmeridian.example' : 'atlasmeridian',
    opExcludeWww ? '-site:www.atlasmeridian.example' : '',
    opPdf ? 'filetype:pdf' : '',
    opLogin ? 'inurl:login' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="cb-stack">
      <div className="cb-page-header">
        <div>
          <h1 className="cb-page-title">
            Visual Concept Explorer
            <span className="cb-badge cb-badge-blue">
              {state.conceptsExplored.length}/{CONCEPT_CATALOG.length} Explored
            </span>
          </h1>
          <p className="cb-page-subtitle">
            Every concept renders an interactive visual architecture, flow, graph, or decision matrix—click nodes, toggle scenarios, and inspect live analyst interpretations.
          </p>
        </div>
        <div className="cb-row">
          <button
            type="button"
            className="cb-btn cb-btn-sm"
            onClick={() => navigate('learn', { topicId: activeConcept.linkedTopicId, stage: 'learn' })}
          >
            Open 7-Stage Lesson
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-blue cb-btn-sm"
            onClick={() => navigate('labs', { labId: activeConcept.linkedLabId })}
          >
            <FlaskConical size={14} /> Practice in Lab
          </button>
        </div>
      </div>

      {/* Concept Picker Bar */}
      <div className="cb-tabs">
        {CONCEPT_CATALOG.map((c) => {
          const explored = state.conceptsExplored.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              className={`cb-tab ${activeConcept.id === c.id ? 'active' : ''}`}
              onClick={() => markConceptExplored(c.id)}
            >
              <Compass size={13} />
              <span>{c.title}</span>
              {explored && activeConcept.id !== c.id && <CheckCircle2 size={12} color="#059669" />}
            </button>
          );
        })}
      </div>

      {/* 1. INTERACTIVE DNS RESOLUTION & RECORD ARCHITECTURE */}
      {activeConcept.vizType === 'dns-architecture' && (
        <div className="cb-stack">
          <div className="cb-card cb-stack">
            <div className="cb-between">
              <div>
                <h2 className="cb-card-title" style={{ margin: 0 }}>
                  Interactive DNS Resolution Architecture (Click Any Component)
                </h2>
                <div className="cb-muted">
                  Step through the Query &amp; Response flow or click any server node to inspect its role and security caveats.
                </div>
              </div>
              <div className="cb-row">
                <button
                  type="button"
                  className="cb-btn cb-btn-blue cb-btn-sm"
                  onClick={() => setDnsFlowStep((s) => (s + 1) % 7)}
                >
                  <Play size={13} /> Step Query Flow ({dnsFlowStep}/6)
                </button>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm"
                  onClick={() => setDnsFlowStep(0)}
                >
                  Reset Flow
                </button>
              </div>
            </div>

            <div className="cb-svg-canvas" style={{ padding: 10 }}>
              <svg viewBox="0 0 920 265" width="100%" height="265">
                {/* Query & Response Flow Arrows */}
                <defs>
                  <marker id="arrowBlue" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="#2563eb" />
                  </marker>
                  <marker id="arrowGreen" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 Z" fill="#059669" />
                  </marker>
                </defs>

                {/* 1. Client -> Resolver */}
                <line x1="160" y1="138" x2="232" y2="138" stroke={dnsFlowStep >= 1 ? '#2563eb' : '#94a3b8'} strokeWidth={dnsFlowStep === 1 ? 3 : 1.8} markerEnd="url(#arrowBlue)" />
                <text x="196" y="128" textAnchor="middle" fontSize="9.5" fill="#1d4ed8" fontWeight="700">1. Query ({selectedRecordType})</text>
                {/* 6. Resolver -> Client Response */}
                <line x1="232" y1="164" x2="160" y2="164" stroke={dnsFlowStep >= 6 ? '#059669' : '#cbd5e1'} strokeWidth={dnsFlowStep === 6 ? 3 : 1.6} strokeDasharray="4 3" markerEnd="url(#arrowGreen)" />
                <text x="196" y="179" textAnchor="middle" fontSize="9.5" fill="#047857" fontWeight="700">6. Cached Reply</text>

                {/* 2. Resolver -> Root */}
                <path d="M 355 130 L 420 75" stroke={dnsFlowStep >= 2 ? '#2563eb' : '#94a3b8'} strokeWidth={dnsFlowStep === 2 ? 3 : 1.8} markerEnd="url(#arrowBlue)" />
                <text x="372" y="92" fontSize="9.5" fill="#1d4ed8" fontWeight="700">2. Root</text>

                {/* 3. Resolver -> TLD */}
                <path d="M 355 168 L 420 218" stroke={dnsFlowStep >= 3 ? '#2563eb' : '#94a3b8'} strokeWidth={dnsFlowStep === 3 ? 3 : 1.8} markerEnd="url(#arrowBlue)" />
                <text x="370" y="210" fontSize="9.5" fill="#1d4ed8" fontWeight="700">3. TLD</text>

                {/* 4. TLD/Resolver -> Authoritative */}
                <path d="M 555 215 L 612 162" stroke={dnsFlowStep >= 4 ? '#2563eb' : '#94a3b8'} strokeWidth={dnsFlowStep === 4 ? 3 : 1.8} markerEnd="url(#arrowBlue)" />
                <text x="580" y="205" fontSize="9.5" fill="#1d4ed8" fontWeight="700">4. Auth NS</text>

                {/* 5. Auth -> Zone Records */}
                <line x1="742" y1="148" x2="782" y2="148" stroke={dnsFlowStep >= 5 ? '#059669' : '#94a3b8'} strokeWidth={dnsFlowStep === 5 ? 3 : 1.8} markerEnd="url(#arrowGreen)" />
                <text x="762" y="136" textAnchor="middle" fontSize="9.5" fill="#047857" fontWeight="700">5. RR</text>

                {DNS_COMPONENTS.map((comp) => {
                  const isSel = selectedDnsComp === comp.id;
                  return (
                    <g
                      key={comp.id}
                      transform={`translate(${comp.x - 45}, ${comp.y})`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedDnsComp(comp.id)}
                    >
                      <rect
                        x="0"
                        y="0"
                        width="135"
                        height="60"
                        rx="8"
                        fill={isSel ? '#0f2544' : '#ffffff'}
                        stroke={isSel ? '#dc2626' : '#2563eb'}
                        strokeWidth={isSel ? 2.5 : 1.4}
                      />
                      <text
                        x="67"
                        y="24"
                        textAnchor="middle"
                        fill={isSel ? '#ffffff' : '#0f2544'}
                        fontSize="11"
                        fontWeight="700"
                      >
                        {comp.label}
                      </text>
                      <text
                        x="67"
                        y="42"
                        textAnchor="middle"
                        fill={isSel ? '#93c5fd' : '#475569'}
                        fontSize="9.5"
                      >
                        {comp.shortRole}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Selected Component Inspector */}
            <div className="cb-grid-3">
              <div className="cb-card-blue">
                <div className="cb-label">Selected Component</div>
                <strong style={{ fontSize: 15 }}>{dnsComp.label}</strong>
                <div className="cb-mono" style={{ fontSize: 12, marginTop: 4 }}>{dnsComp.ipExample}</div>
              </div>
              <div className="cb-card">
                <div className="cb-label">Query &amp; Response Behavior</div>
                <div style={{ fontSize: 12.5 }}><strong>Query:</strong> {dnsComp.queryAction}</div>
                <div style={{ fontSize: 12.5, marginTop: 4 }}><strong>Response:</strong> {dnsComp.responseAction}</div>
              </div>
              <div className="cb-card-amber">
                <div className="cb-label">Analyst Security Note</div>
                <div style={{ fontSize: 12.5 }}>{dnsComp.securityNote}</div>
              </div>
            </div>
          </div>

          {/* Record Type Selector (A, AAAA, CNAME, MX, NS, TXT, SOA) */}
          <div className="cb-card cb-stack">
            <div className="cb-between">
              <h3 className="cb-card-title" style={{ margin: 0 }}>
                Interactive DNS Record Type Inspector
              </h3>
              <div className="cb-row">
                {(['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT', 'SOA'] as DnsRecordSpec['type'][]).map((rt) => (
                  <button
                    key={rt}
                    type="button"
                    className={`cb-btn cb-btn-sm ${selectedRecordType === rt ? 'cb-btn-primary' : ''}`}
                    onClick={() => setSelectedRecordType(rt)}
                  >
                    {rt}
                  </button>
                ))}
              </div>
            </div>

            <div className="cb-terminal">
              <div className="cb-terminal-bar">
                <span>{dnsRecord.type} — {dnsRecord.fullName}</span>
                <span>TTL: {dnsRecord.ttl}s</span>
              </div>
              <div className="cb-terminal-body">
                {`$ ${dnsRecord.sampleQuery}\n\n${dnsRecord.sampleValue}`}
              </div>
            </div>

            <div className="cb-grid-2">
              <div className="cb-card-blue">
                <div className="cb-label">Purpose</div>
                <p style={{ margin: '0 0 10px' }}>{dnsRecord.purpose}</p>
                <div className="cb-label">What It Reveals</div>
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {dnsRecord.reveals.map((r) => <li key={r}>{r}</li>)}
                </ul>
              </div>
              <div className="cb-card">
                <div className="cb-label">What Cannot Be Inferred (Avoid Over-Claims)</div>
                <ul style={{ margin: '0 0 10px', paddingLeft: 18 }}>
                  {dnsRecord.cannotInfer.map((r) => <li key={r}>{r}</li>)}
                </ul>
                <div className="cb-label">Common Analyst Errors</div>
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {dnsRecord.commonErrors.map((r) => <li key={r}>{r}</li>)}
                </ul>
              </div>
              <div className="cb-card-amber">
                <div className="cb-label">Security Considerations</div>
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {dnsRecord.securityConsiderations.map((r) => <li key={r}>{r}</li>)}
                </ul>
              </div>
              <div className="cb-card-green">
                <div className="cb-label">How an Analyst Interprets It</div>
                <p style={{ margin: 0 }}>{dnsRecord.analystInterpretation}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. DOMAIN & ORGANIZATION RELATIONSHIP MAP */}
      {activeConcept.vizType === 'org-relationship-map' && (
        <div className="cb-card cb-stack">
          <div className="cb-between">
            <h2 className="cb-card-title" style={{ margin: 0 }}>
              Domain, Infrastructure &amp; Organization Relationship Map (Atlas Meridian)
            </h2>
            <div className="cb-row">
              {(['all', 'in', 'out'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`cb-btn cb-btn-sm ${orgScopeFilter === f ? 'cb-btn-primary' : ''}`}
                  onClick={() => setOrgScopeFilter(f)}
                >
                  {f === 'all' ? 'Show All Entities' : f === 'in' ? 'In-Scope Only' : 'Out-of-Scope / Prohibited'}
                </button>
              ))}
            </div>
          </div>

          <div className="cb-svg-canvas" style={{ padding: 10 }}>
            <svg viewBox="0 0 800 325" width="100%" height="325">
              {/* Edges */}
              {[
                ['org', 'dom1'], ['org', 'dom2'], ['org', 'cidr'],
                ['dom1', 'cdn'], ['dom1', 'mail'], ['org', 'nord'], ['dom1', 'fake'],
              ].map(([aId, bId]) => {
                const a = ORG_NODES.find((n) => n.id === aId)!;
                const b = ORG_NODES.find((n) => n.id === bId)!;
                const isDanger = b.scope.includes('Prohibited');
                return (
                  <line
                    key={`${aId}-${bId}`}
                    x1={a.x + 70}
                    y1={a.y + 44}
                    x2={b.x + 70}
                    y2={b.y}
                    stroke={isDanger ? '#dc2626' : '#64748b'}
                    strokeWidth="1.6"
                    strokeDasharray={isDanger ? '5 4' : undefined}
                  />
                );
              })}

              {ORG_NODES.map((n) => {
                const isIn = n.scope === 'In Scope';
                const dimmed =
                  (orgScopeFilter === 'in' && !isIn) || (orgScopeFilter === 'out' && isIn);
                const isSel = selectedOrgId === n.id;
                const fill = isSel
                  ? '#0f2544'
                  : n.scope.includes('Prohibited')
                  ? '#fef2f2'
                  : isIn
                  ? '#eff6ff'
                  : '#fffbeb';
                const stroke = isSel
                  ? '#2563eb'
                  : n.scope.includes('Prohibited')
                  ? '#dc2626'
                  : isIn
                  ? '#2563eb'
                  : '#d97706';

                return (
                  <g
                    key={n.id}
                    transform={`translate(${n.x}, ${n.y})`}
                    opacity={dimmed ? 0.25 : 1}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedOrgId(n.id)}
                  >
                    <rect x="0" y="0" width="142" height="46" rx="7" fill={fill} stroke={stroke} strokeWidth={isSel ? 2.4 : 1.4} />
                    <text x="71" y="19" textAnchor="middle" fill={isSel ? '#ffffff' : '#0f2544'} fontSize="10" fontWeight="700">
                      {n.label.length > 21 ? n.label.slice(0, 20) + '…' : n.label}
                    </text>
                    <text x="71" y="35" textAnchor="middle" fill={isSel ? '#93c5fd' : '#475569'} fontSize="9">
                      {n.type}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="cb-card-blue cb-between">
            <div>
              <div className="cb-row">
                <strong>{orgNode.label}</strong>
                <span className={`cb-badge ${orgNode.scope === 'In Scope' ? 'cb-badge-green' : orgNode.scope.includes('Prohibited') ? 'cb-badge-red' : 'cb-badge-amber'}`}>
                  {orgNode.scope}
                </span>
              </div>
              <p style={{ margin: '6px 0 0', fontSize: 13 }}>{orgNode.detail}</p>
            </div>
          </div>
        </div>
      )}

      {/* 3. RECON WORKFLOW VISUALIZATION */}
      {activeConcept.vizType === 'recon-workflow' && (
        <div className="cb-card cb-stack">
          <h2 className="cb-card-title" style={{ margin: 0 }}>
            8-Stage Reconnaissance Workflow Pipeline (Click Any Stage)
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10 }}>
            {WORKFLOW_STAGES.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                className="cb-card"
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  background: selectedWfIdx === idx ? '#0f2544' : '#ffffff',
                  color: selectedWfIdx === idx ? '#ffffff' : 'var(--text-primary)',
                  borderColor: selectedWfIdx === idx ? '#2563eb' : 'var(--border-light)',
                }}
                onClick={() => setSelectedWfIdx(idx)}
              >
                <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.75 }}>STAGE {st.num}</div>
                <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>{st.name}</div>
              </button>
            ))}
          </div>
          <div className="cb-card-blue cb-stack-sm">
            <div style={{ fontSize: 16, fontWeight: 700 }}>
              Stage {WORKFLOW_STAGES[selectedWfIdx].num}: {WORKFLOW_STAGES[selectedWfIdx].name}
            </div>
            <div><strong>Input → Output:</strong> {WORKFLOW_STAGES[selectedWfIdx].inOut}</div>
            <div><strong>Analyst Discipline Tip:</strong> {WORKFLOW_STAGES[selectedWfIdx].tip}</div>
            <div>
              <button type="button" className="cb-btn cb-btn-sm cb-btn-primary" onClick={() => navigate('labs', { labId: 'lab-08' })}>
                Execute Full Workflow in Lab 08 <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. NETWORK PATH VISUALIZATION */}
      {activeConcept.vizType === 'network-path' && (
        <div className="cb-card cb-stack">
          <h2 className="cb-card-title" style={{ margin: 0 }}>
            Interactive Layer-3 Route Path &amp; Hop Inspector (Click Any Hop)
          </h2>
          <div className="cb-svg-canvas" style={{ padding: 12 }}>
            <svg viewBox="0 0 880 140" width="100%" height="140">
              {LAB06_ROUTE_HOPS.map((h, idx) => {
                const x = 14 + idx * 122;
                const isSel = selectedHopNum === h.hop;
                const fill =
                  isSel
                    ? '#0f2544'
                    : h.zone === 'Perimeter Filter'
                    ? '#fef3c7'
                    : h.zone === 'Authorized Target'
                    ? '#ecfdf5'
                    : h.zone === 'Local / RFC 1918'
                    ? '#f1f5f9'
                    : '#eff6ff';
                const stroke =
                  isSel
                    ? '#dc2626'
                    : h.zone === 'Perimeter Filter'
                    ? '#d97706'
                    : h.zone === 'Authorized Target'
                    ? '#059669'
                    : '#2563eb';
                return (
                  <g key={h.hop} style={{ cursor: 'pointer' }} onClick={() => setSelectedHopNum(h.hop)}>
                    {idx < LAB06_ROUTE_HOPS.length - 1 && (
                      <line x1={x + 106} y1="64" x2={x + 122} y2="64" stroke="#64748b" strokeWidth="2" />
                    )}
                    <rect x={x} y="24" width="106" height="80" rx="8" fill={fill} stroke={stroke} strokeWidth={isSel ? 2.4 : 1.3} />
                    <text x={x + 53} y="44" textAnchor="middle" fill={isSel ? '#93c5fd' : '#1d4ed8'} fontSize="10" fontWeight="700">
                      HOP {h.hop}
                    </text>
                    <text x={x + 53} y="63" textAnchor="middle" fill={isSel ? '#ffffff' : '#0f2544'} fontSize="10.5" fontWeight="700">
                      {h.ip}
                    </text>
                    <text x={x + 53} y="82" textAnchor="middle" fill={isSel ? '#cbd5e1' : '#475569'} fontSize="8.5">
                      {h.zone}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="cb-grid-3">
            <div className="cb-card-blue">
              <div className="cb-label">Selected Hop #{hopObj.hop}</div>
              <strong className="cb-mono">{hopObj.ip}</strong>
              <div className="cb-muted">{hopObj.hostname}</div>
            </div>
            <div className="cb-card">
              <div className="cb-label">Zone &amp; ASN</div>
              <strong>{hopObj.zone}</strong>
              <div className="cb-muted">{hopObj.asn} • RTT: {hopObj.rttMs}</div>
            </div>
            <div className={hopObj.zone === 'Perimeter Filter' ? 'cb-card-amber' : 'cb-card-green'}>
              <div className="cb-label">Analyst Interpretation</div>
              <div style={{ fontSize: 12.5 }}>{hopObj.notes}</div>
            </div>
          </div>
        </div>
      )}

      {/* 5. EMAIL HEADER FLOW VISUALIZATION */}
      {activeConcept.vizType === 'email-header-flow' && (
        <div className="cb-card cb-stack">
          <div className="cb-between">
            <h2 className="cb-card-title" style={{ margin: 0 }}>
              Email Header Hop Flow (Read Received: Bottom-to-Top)
            </h2>
            <div className="cb-row">
              <button
                type="button"
                className={`cb-btn cb-btn-sm ${emailScenario === 'spoofed' ? 'cb-btn-danger' : ''}`}
                onClick={() => {
                  setEmailScenario('spoofed');
                  setSelectedEmailHop(1);
                }}
              >
                Scenario A: Spoofed Invoice
              </button>
              <button
                type="button"
                className={`cb-btn cb-btn-sm ${emailScenario === 'forwarded' ? 'cb-btn-blue' : ''}`}
                onClick={() => {
                  setEmailScenario('forwarded');
                  setSelectedEmailHop(1);
                }}
              >
                Scenario B: Legitimate Forwarded Mail
              </button>
            </div>
          </div>

          <div className="cb-row">
            <span className={`cb-badge ${emailObj.auth.spf === 'pass' ? 'cb-badge-green' : emailObj.auth.spf === 'softfail' ? 'cb-badge-amber' : 'cb-badge-red'}`}>
              SPF: {emailObj.auth.spf.toUpperCase()}
            </span>
            <span className={`cb-badge ${emailObj.auth.dkim === 'pass' ? 'cb-badge-green' : 'cb-badge-red'}`}>
              DKIM: {emailObj.auth.dkim.toUpperCase()}
            </span>
            <span className={`cb-badge ${emailObj.auth.dmarc === 'pass' ? 'cb-badge-green' : 'cb-badge-red'}`}>
              DMARC: {emailObj.auth.dmarc.toUpperCase()} ({emailObj.auth.dmarcPolicy})
            </span>
          </div>

          <div className="cb-grid-3">
            {emailObj.hopsBottomToTop.map((h) => (
              <button
                key={h.order}
                type="button"
                className="cb-card"
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderColor: selectedEmailHop === h.order ? '#2563eb' : 'var(--border-light)',
                  background: selectedEmailHop === h.order ? '#eff6ff' : '#fff',
                }}
                onClick={() => setSelectedEmailHop(h.order)}
              >
                <div className="cb-between">
                  <span className="cb-badge cb-badge-navy">Chronological Hop #{h.order}</span>
                  <span className="cb-muted">{h.time}</span>
                </div>
                <div style={{ fontWeight: 700, marginTop: 6, fontSize: 13 }}>{h.fromHost} → {h.byHost}</div>
                <div className="cb-mono" style={{ fontSize: 11.5, color: 'var(--blue-600)', marginTop: 2 }}>IP: {h.ip}</div>
                <div style={{ fontSize: 12, marginTop: 6, color: 'var(--text-secondary)' }}>{h.note}</div>
              </button>
            ))}
          </div>

          <div className={emailScenario === 'spoofed' ? 'cb-card-alert' : 'cb-card-green'}>
            <strong>Authentication Synthesis:</strong> {emailObj.auth.detail}
          </div>
        </div>
      )}

      {/* 6. WHOIS / RDAP TIMELINE COMPARATOR */}
      {activeConcept.vizType === 'whois-rdap' && (
        <div className="cb-card cb-stack">
          <h2 className="cb-card-title" style={{ margin: 0 }}>
            WHOIS / RDAP Trust Signal Comparison: Legitimate Aged Domain vs. Newly Registered Lookalike
          </h2>
          <div className="cb-table-wrap">
            <table className="cb-table">
              <thead>
                <tr>
                  <th>Signal Field</th>
                  <th>atlasmeridian.example (Primary)</th>
                  <th>atlas-dev.example (Secondary)</th>
                  <th>atlas-support-verify.example (Lookalike)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Creation Date / Age</strong></td>
                  <td><span className="cb-badge cb-badge-green">2018-03-12 (~8 years)</span></td>
                  <td><span className="cb-badge cb-badge-blue">2023-07-08 (~3 years)</span></td>
                  <td><span className="cb-badge cb-badge-red">2026-11-20 (4 days old!)</span></td>
                </tr>
                <tr>
                  <td><strong>Registrar</strong></td>
                  <td>EnterpriseMark Corporate</td>
                  <td>EnterpriseMark Corporate</td>
                  <td>QuickBudget Domains Ltd (Mismatch)</td>
                </tr>
                <tr>
                  <td><strong>EPP Status Locks</strong></td>
                  <td>Transfer + Delete + Update Locked</td>
                  <td>Transfer Locked</td>
                  <td><span className="cb-badge cb-badge-red">ok (No locks)</span></td>
                </tr>
                <tr>
                  <td><strong>DNSSEC</strong></td>
                  <td>signedDelegation</td>
                  <td>unsigned (Hardening opportunity)</td>
                  <td>unsigned</td>
                </tr>
                <tr>
                  <td><strong>Authoritative NS</strong></td>
                  <td className="cb-mono">ns1.atlasmeridian.example</td>
                  <td className="cb-mono">ns1.atlasmeridian.example (Match)</td>
                  <td className="cb-mono">ns1.fastpark-dns.example (Mismatch)</td>
                </tr>
                <tr>
                  <td><strong>Privacy Redaction</strong></td>
                  <td>Personal email redacted</td>
                  <td>Registrant redacted</td>
                  <td>Registrant redacted (Redaction alone ≠ malice!)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 7. SEARCH OPERATOR INTERACTIVE BUILDER */}
      {activeConcept.vizType === 'search-operators' && (
        <div className="cb-card cb-stack">
          <h2 className="cb-card-title" style={{ margin: 0 }}>
            Interactive Search Operator Composer
          </h2>
          <div className="cb-row">
            <label className="cb-btn cb-btn-sm">
              <input type="checkbox" checked={opSite} onChange={(e) => setOpSite(e.target.checked)} /> site:atlasmeridian.example
            </label>
            <label className="cb-btn cb-btn-sm">
              <input type="checkbox" checked={opExcludeWww} onChange={(e) => setOpExcludeWww(e.target.checked)} /> -site:www.atlasmeridian.example
            </label>
            <label className="cb-btn cb-btn-sm">
              <input type="checkbox" checked={opPdf} onChange={(e) => setOpPdf(e.target.checked)} /> filetype:pdf
            </label>
            <label className="cb-btn cb-btn-sm">
              <input type="checkbox" checked={opLogin} onChange={(e) => setOpLogin(e.target.checked)} /> inurl:login
            </label>
          </div>
          <div className="cb-terminal">
            <div className="cb-terminal-bar">
              <span>Composed Passive Query</span>
              <span>Zero packets sent to target servers</span>
            </div>
            <div className="cb-terminal-body">{builtSearchQuery}</div>
          </div>
          <div className="cb-card-blue">
            <strong>Query Effect:</strong>{' '}
            {opSite ? 'Scoped strictly to Atlas Meridian domain. ' : 'Unscoped broad keyword search (high noise!). '}
            {opExcludeWww ? 'Excludes primary marketing site to spotlight subdomains. ' : ''}
            {opPdf ? 'Filters strictly for indexed PDF files. ' : ''}
            {opLogin ? 'Targets URLs containing "login" (portals/staging). ' : ''}
          </div>
        </div>
      )}

      {/* 8. AI VERIFICATION GATE */}
      {activeConcept.vizType === 'ai-verification' && (
        <div className="cb-card cb-stack">
          <div className="cb-between">
            <h2 className="cb-card-title" style={{ margin: 0 }}>
              AI Grounding &amp; Hallucination Verification Gate
            </h2>
            <div className="cb-row">
              <button
                type="button"
                className={`cb-btn cb-btn-sm ${aiMode === 'ungrounded' ? 'cb-btn-danger' : ''}`}
                onClick={() => setAiMode('ungrounded')}
              >
                Weak Ungrounded Prompt
              </button>
              <button
                type="button"
                className={`cb-btn cb-btn-sm ${aiMode === 'grounded' ? 'cb-btn-blue' : ''}`}
                onClick={() => setAiMode('grounded')}
              >
                Grounded Evidence-Bounded Prompt
              </button>
            </div>
          </div>

          {aiMode === 'ungrounded' ? (
            <div className="cb-card-alert cb-stack-sm">
              <div className="cb-row">
                <ShieldAlert size={16} color="#dc2626" />
                <strong>Prompt: &ldquo;Tell me all security vulnerabilities on atlasmeridian.example.&rdquo;</strong>
              </div>
              <div>
                <strong>Failure Mode:</strong> Without primary evidence supplied, an LLM invents plausible-sounding assets (e.g., <code className="cb-mono">ftp.atlasmeridian.example</code> at <code className="cb-mono">198.51.100.99</code>) and misstates DMARC policy.
              </div>
            </div>
          ) : (
            <div className="cb-card-green cb-stack-sm">
              <strong>
                Prompt: &ldquo;Using ONLY the 4 attached DNS and WHOIS records below, summarize observed mail and CDN dependencies. Do not invent IPs or hosts. Explicitly list any missing evidence under Limitations.&rdquo;
              </strong>
              <div>
                <strong>Why It Works:</strong> Constrains scope, supplies primary deterministic data, forbids extrapolation, and still passes through a human Verification Gate before reporting.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
