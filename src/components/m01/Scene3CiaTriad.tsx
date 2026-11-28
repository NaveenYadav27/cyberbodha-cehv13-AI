import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Hash,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  Scale,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  StepForward,
  UserCheck,
  UserX,
  XCircle,
} from 'lucide-react';
import { CIA_TRIAD_DETAILS } from '../../data/module01PilotData';
import {
  CiaPillar,
  OrgScenarioConfig,
  PilotLanguage,
} from '../../types/module01Pilot';

interface Props {
  org: OrgScenarioConfig;
  language: PilotLanguage;
  inspectedPillars: CiaPillar[];
  onInspectPillar: (pillar: CiaPillar) => void;
  onJumpToIncident: (pillar: CiaPillar) => void;
  onEscalateToSocLab?: (pillar: CiaPillar) => void;
}

/** Deterministic lightweight 64-hex hash visualizer (avalanche effect for teaching) */
function computeVisualHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  let h3 = 0x1b873593;
  let h4 = 0x85ebca6b;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
    h3 = Math.imul(h3 ^ (ch + i), 2246822519);
    h4 = Math.imul(h4 ^ (ch * 31), 3266489917);
  }
  const part = (n: number) => ((n >>> 0).toString(16)).padStart(8, '0');
  return `${part(h1)}${part(h2)}${part(h3)}${part(h4)}`;
}

interface TradeOffPreset {
  id: string;
  label: string;
  decisionSummary: string;
  c: number;
  i: number;
  a: number;
  effectNote: string;
}

const TRADEOFF_PRESETS: TradeOffPreset[] = [
  {
    id: 'balanced',
    label: 'Balanced Enterprise Controls (Recommended)',
    decisionSummary: 'RBAC + MFA + SHA-256 Signing + Redundant Failover + Offline Backups.',
    c: 92,
    i: 94,
    a: 95,
    effectNote:
      'Strong equilibrium: unauthorized eyes are blocked, tampering is caught instantly, and legitimate users stay online smoothly.',
  },
  {
    id: 'extreme-conf',
    label: 'Extreme Lockdown (5 Manual Approvals per Login)',
    decisionSummary: 'Require 5 consecutive manager approvals and air-gapped terminals for every read.',
    c: 99,
    i: 90,
    a: 28,
    effectNote:
      'Trade-off visible: Confidentiality climbs to 99%, but Availability collapses to 28% — emergency doctors or exam proctors cannot reach records in time!',
  },
  {
    id: 'zero-friction',
    label: 'Zero Friction (No Passwords, Open Edit Access)',
    decisionSummary: 'Remove login gates and write approvals so everyone accesses portals instantly.',
    c: 12,
    i: 18,
    a: 96,
    effectNote:
      'Trade-off visible: Fast initial Availability, but Confidentiality (12%) and Integrity (18%) collapse immediately—leading to leaks and silent record tampering.',
  },
  {
    id: 'untested-dr',
    label: 'Strict Encryption + No Redundancy / Untested Backups',
    decisionSummary: 'Encrypt all disks and sign all rows, but run on one server with no failover.',
    c: 95,
    i: 95,
    a: 32,
    effectNote:
      'Trade-off visible: Data is secret and untampered, yet a single crash or DDoS flood leaves authorized users locked out (Availability = 32%).',
  },
];

interface MiniDecisionScenario {
  id: string;
  pillar: CiaPillar;
  situation: string;
  controls: { id: string; label: string; isBest: boolean; outcome: string }[];
}

const MINI_DECISIONS: MiniDecisionScenario[] = [
  {
    id: 'dec-conf',
    pillar: 'confidentiality',
    situation:
      'A temporary campus intern discovers a shared URL that opens private student scholarship bank accounts without checking their user role.',
    controls: [
      {
        id: 'c1',
        label: 'Enforce Authentication + Role-Based Authorization (RBAC) + Encryption',
        isBest: true,
        outcome:
          'Protected! The system authenticates the intern, checks their role, denies access (HTTP 403), and keeps confidential records safe.',
      },
      {
        id: 'c2',
        label: 'Add two extra load-balanced web servers',
        isBest: false,
        outcome:
          'Ineffective: Load balancers protect Availability, not Confidentiality. The intern can still download the private bank accounts!',
      },
      {
        id: 'c3',
        label: 'Run a nightly SHA-256 checksum on the folder',
        isBest: false,
        outcome:
          'Ineffective: Checksums detect modification (Integrity), but do not stop unauthorized viewing or copying.',
      },
    ],
  },
  {
    id: 'dec-int',
    pillar: 'integrity',
    situation:
      'Someone with database write access secretly changes a student’s exam score from 41/100 to 94/100 before official transcripts are printed.',
    controls: [
      {
        id: 'i1',
        label: 'Deploy DDoS rate limiting on the homepage',
        isBest: false,
        outcome:
          'Ineffective: Rate limiting protects Availability against traffic floods, but cannot detect unauthorized score edits.',
      },
      {
        id: 'i2',
        label: 'Enable Cryptographic Hash Verification (SHA-256) + Write Approvals + Audit Logs',
        isBest: true,
        outcome:
          'Protected! The recomputed hash immediately mismatches the signed original hash, blocking the tampered grade and alerting auditors.',
      },
      {
        id: 'i3',
        label: 'Add a UPS backup battery to the server rack',
        isBest: false,
        outcome:
          'Ineffective: Power backup protects Availability during power cuts, not data Integrity against tampering.',
      },
    ],
  },
  {
    id: 'dec-avail',
    pillar: 'availability',
    situation:
      'At 9:00 AM on final exam morning, the single examination server crashes under a traffic spike, locking 4,000 authorized students out.',
    controls: [
      {
        id: 'a1',
        label: 'Deploy Redundant Failover Nodes + Load Balancer + Tested Offline Backups',
        isBest: true,
        outcome:
          'Protected! Traffic automatically fails over to the healthy standby node and service recovers rapidly so students finish their exam.',
      },
      {
        id: 'a2',
        label: 'Require longer 24-character student passwords',
        isBest: false,
        outcome:
          'Ineffective: Stronger passwords help Confidentiality, but will not bring a crashed single server back online.',
      },
      {
        id: 'a3',
        label: 'Mask student phone numbers in the database',
        isBest: false,
        outcome:
          'Ineffective: Data masking protects Confidentiality, while the exam portal remains 503 Offline.',
      },
    ],
  },
];

export const Scene3CiaTriad: React.FC<Props> = ({
  org,
  language,
  inspectedPillars,
  onInspectPillar,
  onJumpToIncident,
  onEscalateToSocLab,
}) => {
  const [selected, setSelected] = useState<CiaPillar>('confidentiality');
  const [showTradeoff, setShowTradeoff] = useState<boolean>(false);
  const [tradeoffId, setTradeoffId] = useState<string>('balanced');

  // --- PRIORITY 1: Confidentiality Live Flow State ---
  const [confActor, setConfActor] = useState<'unauthorized' | 'authorized'>('unauthorized');
  const [confStep, setConfStep] = useState<number>(4); // 0..4
  const [confPlaying, setConfPlaying] = useState<boolean>(false);

  // --- PRIORITY 2A: Integrity Live Hash & Tamper Lab State ---
  const originalRecordText = useMemo(() => {
    if (org.id === 'hospital') return 'Patient: P-402 | Rx: Warfarin | Dose: 5 mg';
    if (org.id === 'bank') return 'Txn: #9910 | Payee: Vendor-A109 | Amt: INR 50,000';
    if (org.id === 'company') return 'Release: v4.2 | Module: Billing | Signed: QA-Lead';
    return 'Student: CS-2041 | Course: CS301 | Marks: 41/100 (F)';
  }, [org.id]);

  const [liveRecordText, setLiveRecordText] = useState<string>(originalRecordText);
  const [tamperActionTaken, setTamperActionTaken] = useState<'none' | 'quarantined' | 'restored'>(
    'none'
  );

  useEffect(() => {
    setLiveRecordText(originalRecordText);
    setTamperActionTaken('none');
  }, [originalRecordText]);

  const originalHash = useMemo(() => computeVisualHash(originalRecordText), [originalRecordText]);
  const liveHash = useMemo(() => computeVisualHash(liveRecordText), [liveRecordText]);
  const isTampered = liveRecordText !== originalRecordText;

  // --- PRIORITY 2B: Availability Failover & Recovery Architecture State ---
  const [availRedundancyOn, setAvailRedundancyOn] = useState<boolean>(true);
  const [availStage, setAvailStage] = useState<'normal' | 'failure' | 'failover' | 'restored'>(
    'normal'
  );

  // --- PRIORITY 4: Student Decision-Making Mini-Lab State ---
  const [decisionIdx, setDecisionIdx] = useState<number>(0);
  const [pickedPillar, setPickedPillar] = useState<CiaPillar | null>(null);
  const [pickedControlId, setPickedControlId] = useState<string | null>(null);
  const [decisionEvaluated, setDecisionEvaluated] = useState<boolean>(false);

  // Auto-step Confidentiality animation
  useEffect(() => {
    if (!confPlaying) return;
    const t = window.setInterval(() => {
      setConfStep((prev) => {
        if (prev >= 4) {
          setConfPlaying(false);
          return 4;
        }
        return prev + 1;
      });
    }, 1150);
    return () => window.clearInterval(t);
  }, [confPlaying]);

  const detail = CIA_TRIAD_DETAILS[selected];
  const activeTradeoff =
    TRADEOFF_PRESETS.find((t) => t.id === tradeoffId) || TRADEOFF_PRESETS[0];
  const activeDecision = MINI_DECISIONS[decisionIdx];

  const handleSelectPillar = (pillar: CiaPillar) => {
    setSelected(pillar);
    onInspectPillar(pillar);
    // Sync decision scenario to match pillar if student hasn't submitted yet
    const matchIdx = MINI_DECISIONS.findIndex((d) => d.pillar === pillar);
    if (matchIdx >= 0 && !decisionEvaluated) {
      setDecisionIdx(matchIdx);
    }
  };

  const simulateTamperPreset = () => {
    setTamperActionTaken('none');
    if (org.id === 'hospital') {
      setLiveRecordText('Patient: P-402 | Rx: Warfarin | Dose: 50 mg');
    } else if (org.id === 'bank') {
      setLiveRecordText('Txn: #9910 | Payee: Hacker-X999 | Amt: INR 5,00,000');
    } else if (org.id === 'company') {
      setLiveRecordText('Release: v4.2 | Module: Billing | Signed: UNSIGNED-MOD');
    } else {
      setLiveRecordText('Student: CS-2041 | Course: CS301 | Marks: 94/100 (A+)');
    }
  };

  const triggerAvailabilityFailure = () => {
    setAvailStage('failure');
  };

  const triggerAvailabilityRecovery = () => {
    if (!availRedundancyOn) {
      setAvailStage('failure');
      return;
    }
    setAvailStage('failover');
    window.setTimeout(() => {
      setAvailStage('restored');
    }, 900);
  };

  const chosenControlObj = activeDecision.controls.find((c) => c.id === pickedControlId);
  const decisionPillarCorrect = pickedPillar === activeDecision.pillar;
  const decisionControlCorrect = Boolean(chosenControlObj?.isBest);

  return (
    <div className="cb-stack cb-m01-scene-enter">
      {/* TOP SECTION: Interactive Animated CIA Triad + Selected Pillar Concept Summary */}
      <div className="cb-split-main">
        {/* Left: Equilateral Animated CIA Triad SVG */}
        <div className="cb-card" style={{ padding: 14 }}>
          <div className="cb-between" style={{ marginBottom: 8 }}>
            <strong style={{ fontSize: 14, color: 'var(--navy-950)' }}>
              Interactive CIA Triad — Click a pillar to launch its live visual lab
            </strong>
            <span className="cb-badge cb-badge-blue">
              {inspectedPillars.length}/3 Pillars Explored
            </span>
          </div>

          <div className="cb-svg-canvas">
            <svg
              viewBox="0 0 540 345"
              width="100%"
              style={{ display: 'block', minHeight: 270 }}
              role="img"
              aria-label="Interactive animated CIA Triad diagram"
            >
              <defs>
                <radialGradient id="ciaCoreGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#eff6ff" stopOpacity="0.1" />
                </radialGradient>
              </defs>

              <circle cx="270" cy="192" r="102" fill="url(#ciaCoreGlow)" />

              {/* Animated Triad Edges */}
              <line
                x1="270"
                y1="68"
                x2="118"
                y2="280"
                stroke={
                  selected === 'confidentiality' || selected === 'integrity'
                    ? '#1d4ed8'
                    : '#cbd5e1'
                }
                strokeWidth={
                  selected === 'confidentiality' || selected === 'integrity' ? 3 : 2
                }
                className="cb-svg-flow"
              />
              <line
                x1="270"
                y1="68"
                x2="422"
                y2="280"
                stroke={
                  selected === 'confidentiality' || selected === 'availability'
                    ? '#1d4ed8'
                    : '#cbd5e1'
                }
                strokeWidth={
                  selected === 'confidentiality' || selected === 'availability' ? 3 : 2
                }
                className="cb-svg-flow"
              />
              <line
                x1="118"
                y1="280"
                x2="422"
                y2="280"
                stroke={
                  selected === 'integrity' || selected === 'availability'
                    ? '#059669'
                    : '#cbd5e1'
                }
                strokeWidth={
                  selected === 'integrity' || selected === 'availability' ? 3 : 2
                }
                className="cb-svg-flow"
              />

              {/* Central Protected Information Core */}
              <circle
                cx="270"
                cy="196"
                r="50"
                fill="#0f2544"
                stroke={detail.accentColor}
                strokeWidth="3"
              />
              <circle
                cx="270"
                cy="196"
                r="58"
                fill="none"
                stroke={detail.accentColor}
                strokeWidth="1.5"
                strokeDasharray="5 5"
                className="cb-svg-pulse"
              />
              <text x="270" y="189" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
                PROTECTED
              </text>
              <text x="270" y="204" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#93c5fd">
                INFORMATION
              </text>
              <text x="270" y="218" textAnchor="middle" fontSize="9" fill="#e2eeff">
                {org.name.slice(0, 18)}
              </text>

              {/* Confidentiality Vertex */}
              <g
                style={{ cursor: 'pointer' }}
                onClick={() => handleSelectPillar('confidentiality')}
                role="button"
                tabIndex={0}
                aria-label="Select Confidentiality pillar"
              >
                {selected === 'confidentiality' && (
                  <circle
                    cx="270"
                    cy="66"
                    r="48"
                    fill="none"
                    stroke="#1d4ed8"
                    strokeWidth="2.5"
                    className="cb-svg-pulse"
                  />
                )}
                <circle
                  cx="270"
                  cy="66"
                  r="41"
                  fill={selected === 'confidentiality' ? '#1d4ed8' : '#ffffff'}
                  stroke="#1d4ed8"
                  strokeWidth="2.4"
                />
                <text
                  x="270"
                  y="60"
                  textAnchor="middle"
                  fontSize="17"
                  fontWeight="800"
                  fill={selected === 'confidentiality' ? '#ffffff' : '#1d4ed8'}
                >
                  C
                </text>
                <text
                  x="270"
                  y="76"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill={selected === 'confidentiality' ? '#dbeafe' : '#0f1f38'}
                >
                  Confidentiality
                </text>
                <text
                  x="270"
                  y="89"
                  textAnchor="middle"
                  fontSize="8.2"
                  fill={selected === 'confidentiality' ? '#bfdbfe' : '#5c708a'}
                >
                  Right Eyes Only
                </text>
              </g>

              {/* Integrity Vertex */}
              <g
                style={{ cursor: 'pointer' }}
                onClick={() => handleSelectPillar('integrity')}
                role="button"
                tabIndex={0}
                aria-label="Select Integrity pillar"
              >
                {selected === 'integrity' && (
                  <circle
                    cx="118"
                    cy="280"
                    r="48"
                    fill="none"
                    stroke="#047857"
                    strokeWidth="2.5"
                    className="cb-svg-pulse"
                  />
                )}
                <circle
                  cx="118"
                  cy="280"
                  r="41"
                  fill={selected === 'integrity' ? '#047857' : '#ffffff'}
                  stroke="#047857"
                  strokeWidth="2.4"
                />
                <text
                  x="118"
                  y="274"
                  textAnchor="middle"
                  fontSize="17"
                  fontWeight="800"
                  fill={selected === 'integrity' ? '#ffffff' : '#047857'}
                >
                  I
                </text>
                <text
                  x="118"
                  y="290"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill={selected === 'integrity' ? '#d1fae5' : '#0f1f38'}
                >
                  Integrity
                </text>
                <text
                  x="118"
                  y="303"
                  textAnchor="middle"
                  fontSize="8.2"
                  fill={selected === 'integrity' ? '#a7f3d0' : '#5c708a'}
                >
                  Accurate &amp; Untampered
                </text>
              </g>

              {/* Availability Vertex */}
              <g
                style={{ cursor: 'pointer' }}
                onClick={() => handleSelectPillar('availability')}
                role="button"
                tabIndex={0}
                aria-label="Select Availability pillar"
              >
                {selected === 'availability' && (
                  <circle
                    cx="422"
                    cy="280"
                    r="48"
                    fill="none"
                    stroke="#b45309"
                    strokeWidth="2.5"
                    className="cb-svg-pulse"
                  />
                )}
                <circle
                  cx="422"
                  cy="280"
                  r="41"
                  fill={selected === 'availability' ? '#b45309' : '#ffffff'}
                  stroke="#b45309"
                  strokeWidth="2.4"
                />
                <text
                  x="422"
                  y="274"
                  textAnchor="middle"
                  fontSize="17"
                  fontWeight="800"
                  fill={selected === 'availability' ? '#ffffff' : '#b45309'}
                >
                  A
                </text>
                <text
                  x="422"
                  y="290"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill={selected === 'availability' ? '#fef3c7' : '#0f1f38'}
                >
                  Availability
                </text>
                <text
                  x="422"
                  y="303"
                  textAnchor="middle"
                  fontSize="8.2"
                  fill={selected === 'availability' ? '#fde68a' : '#5c708a'}
                >
                  Ready When Needed
                </text>
              </g>
            </svg>
          </div>

          <div className="cb-row" style={{ marginTop: 10, justifyContent: 'center' }}>
            {(['confidentiality', 'integrity', 'availability'] as CiaPillar[]).map((p) => (
              <button
                key={p}
                type="button"
                className={`cb-btn cb-btn-sm ${selected === p ? 'cb-btn-primary' : ''}`}
                onClick={() => handleSelectPillar(p)}
              >
                {inspectedPillars.includes(p) && <CheckCircle2 size={12} />}
                {CIA_TRIAD_DETAILS[p].name}
              </button>
            ))}
            <button
              type="button"
              className={`cb-btn cb-btn-sm ${showTradeoff ? 'cb-btn-blue' : ''}`}
              onClick={() => setShowTradeoff((v) => !v)}
            >
              <Scale size={13} /> Balance &amp; Trade-Offs Lab
            </button>
          </div>
        </div>

        {/* Right: Structured Concept Context (Retaining All Approved Fields) */}
        <div className="cb-card cb-stack" style={{ borderTop: `4px solid ${detail.accentColor}` }}>
          <div className="cb-between">
            <div>
              <span
                className="cb-badge"
                style={{ background: detail.softBg, color: detail.accentColor }}
              >
                {selected === 'confidentiality' ? (
                  <Lock size={12} />
                ) : selected === 'integrity' ? (
                  <ShieldCheck size={12} />
                ) : (
                  <Server size={12} />
                )}
                CIA PILLAR
              </span>
              <h3 style={{ margin: '5px 0 0', fontSize: 18, color: 'var(--navy-950)' }}>
                {language === 'te' ? detail.teluguName : detail.name}
              </h3>
            </div>
            <div className="cb-row" style={{ gap: 6 }}>
              <button
                type="button"
                className="cb-btn cb-btn-sm"
                onClick={() => onJumpToIncident(selected)}
              >
                Incident {detail.relatedIncidentCode} <ArrowUpRight size={13} />
              </button>
              {onEscalateToSocLab && (
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-blue"
                  onClick={() => onEscalateToSocLab(selected)}
                >
                  Open in Scene 5 SOC Lab <ArrowUpRight size={13} />
                </button>
              )}
            </div>
          </div>

          <div
            style={{
              background: detail.softBg,
              padding: '9px 12px',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: 13.5,
              color: 'var(--navy-950)',
            }}
          >
            {detail.shortDefinition[language]}
          </div>

          <div className="cb-stack-sm" style={{ fontSize: 12.8 }}>
            <div>
              <strong style={{ color: 'var(--navy-900)' }}>Simple Beginner Explanation:</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>
                {detail.beginnerExplanation[language]}
              </span>
            </div>
            <div>
              <strong style={{ color: 'var(--navy-900)' }}>Daily-Life Analogy:</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>
                {detail.dailyLifeAnalogy[language]}
              </span>
            </div>
            <div>
              <strong style={{ color: 'var(--navy-900)' }}>
                Organizational Example ({org.name}):
              </strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>
                {org.triadExamples[selected][language]}
              </span>
            </div>
            <div>
              <strong style={{ color: 'var(--navy-900)' }}>Technical Example:</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>
                {detail.technicalExample[language]}
              </span>
            </div>
          </div>

          <div className="cb-grid-2" style={{ gap: 10 }}>
            <div style={{ background: '#f8fbff', padding: 9, borderRadius: 8, border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#047857', marginBottom: 4 }}>
                KEY SECURITY CONTROLS
              </div>
              <ul style={{ margin: 0, paddingLeft: 15, fontSize: 11.8, color: 'var(--text-primary)' }}>
                {detail.securityControls.map((c, i) => (
                  <li key={i} style={{ marginBottom: 2 }}>
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ background: '#fef2f2', padding: 9, borderRadius: 8, border: '1px solid #fecaca' }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#b91c1c', marginBottom: 4 }}>
                <ShieldAlert size={11} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                CONSEQUENCES OF FAILURE
              </div>
              <ul style={{ margin: 0, paddingLeft: 15, fontSize: 11.8, color: '#7f1d1d' }}>
                {detail.consequencesOfFailure.map((c, i) => (
                  <li key={i} style={{ marginBottom: 2 }}>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          PRIORITIES 1 & 2: LIVE VISUAL MECHANICS SIMULATOR FOR SELECTED PILLAR
          ===================================================================== */}
      <div
        className="cb-card cb-stack"
        style={{
          borderLeft: `4px solid ${detail.accentColor}`,
          background: '#ffffff',
        }}
      >
        {/* ---------- PILLAR 1: CONFIDENTIALITY LIVE ACCESS PIPELINE ---------- */}
        {selected === 'confidentiality' && (
          <>
            <div className="cb-between">
              <div>
                <span className="cb-badge cb-badge-blue">
                  <Lock size={11} /> SEE CONFIDENTIALITY IN ACTION
                </span>
                <h3 style={{ margin: '4px 0 0', fontSize: 16, color: 'var(--navy-950)' }}>
                  Visual Sequence: Authentication → Authorization → Access Granted or Denied
                </h3>
              </div>

              <div className="cb-row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className={`cb-btn cb-btn-sm ${
                    confActor === 'unauthorized' ? 'cb-btn-danger' : ''
                  }`}
                  onClick={() => {
                    setConfActor('unauthorized');
                    setConfStep(0);
                    setConfPlaying(true);
                  }}
                >
                  <UserX size={13} /> Test Unauthorized User
                </button>
                <button
                  type="button"
                  className={`cb-btn cb-btn-sm ${
                    confActor === 'authorized' ? 'cb-btn-blue' : ''
                  }`}
                  onClick={() => {
                    setConfActor('authorized');
                    setConfStep(0);
                    setConfPlaying(true);
                  }}
                >
                  <UserCheck size={13} /> Test Authorized User
                </button>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm"
                  onClick={() => {
                    setConfPlaying(false);
                    setConfStep((s) => (s + 1) % 5);
                  }}
                >
                  <StepForward size={13} /> Step
                </button>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-primary"
                  onClick={() => {
                    setConfStep(0);
                    setConfPlaying(true);
                  }}
                >
                  <Play size={13} /> Replay Flow
                </button>
              </div>
            </div>

            {/* 5-Stage Animated SVG Confidentiality Pipeline */}
            <div className="cb-svg-canvas" style={{ padding: 10 }}>
              <svg
                viewBox="0 0 760 190"
                width="100%"
                style={{ display: 'block', minHeight: 165 }}
                role="img"
                aria-label="Confidentiality visual authentication and authorization sequence"
              >
                {[
                  {
                    step: 0,
                    x: 82,
                    title: '1. Record Request',
                    sub: confActor === 'unauthorized' ? 'Guest / Intern' : 'Authorized Staff',
                    badge: 'GET /records',
                  },
                  {
                    step: 1,
                    x: 228,
                    title: '2. Authentication',
                    sub: 'Verify Identity + MFA',
                    badge: 'WHO ARE YOU?',
                  },
                  {
                    step: 2,
                    x: 380,
                    title: '3. Authorization',
                    sub: 'Check Role (RBAC)',
                    badge: 'ALLOWED?',
                  },
                  {
                    step: 3,
                    x: 532,
                    title: '4. Decision Gate',
                    sub: confActor === 'unauthorized' ? 'HTTP 403 DENIED' : 'HTTP 200 GRANTED',
                    badge: confActor === 'unauthorized' ? 'BLOCKED' : 'APPROVED',
                  },
                  {
                    step: 4,
                    x: 678,
                    title: '5. Information',
                    sub:
                      confActor === 'unauthorized'
                        ? 'Secret Stays Hidden'
                        : 'Decrypted & Served',
                    badge: 'PROTECTED',
                  },
                ].map((node, idx, arr) => {
                  const reached = confStep >= node.step;
                  const isCurrent = confStep === node.step;
                  const isDeniedNode =
                    confActor === 'unauthorized' && node.step === 3 && reached;
                  const isGrantedNode =
                    confActor === 'authorized' && node.step >= 3 && reached;
                  const strokeCol = isDeniedNode
                    ? '#dc2626'
                    : isGrantedNode || (node.step === 4 && reached)
                    ? '#059669'
                    : reached
                    ? '#1d4ed8'
                    : '#cbd5e1';
                  const fillCol = isCurrent
                    ? strokeCol
                    : isDeniedNode
                    ? '#fef2f2'
                    : isGrantedNode || (node.step === 4 && reached)
                    ? '#ecfdf5'
                    : reached
                    ? '#eff6ff'
                    : '#ffffff';

                  return (
                    <g key={node.step}>
                      {idx < arr.length - 1 && (
                        <line
                          x1={node.x + 62}
                          y1={82}
                          x2={arr[idx + 1].x - 62}
                          y2={82}
                          stroke={
                            confActor === 'unauthorized' && idx === 3 && confStep >= 3
                              ? '#dc2626'
                              : confStep > idx
                              ? '#2563eb'
                              : '#cbd5e1'
                          }
                          strokeWidth={confStep > idx ? 3 : 1.8}
                          strokeDasharray={
                            confActor === 'unauthorized' && idx === 3 ? '3 4' : undefined
                          }
                          className={confStep === idx + 1 ? 'cb-svg-flow-fast' : undefined}
                        />
                      )}

                      <g
                        style={{ cursor: 'pointer' }}
                        onClick={() => {
                          setConfPlaying(false);
                          setConfStep(node.step);
                        }}
                      >
                        <rect
                          x={node.x - 62}
                          y={44}
                          width="124"
                          height="76"
                          rx="10"
                          fill={fillCol}
                          stroke={strokeCol}
                          strokeWidth={isCurrent ? 2.5 : 1.6}
                        />
                        <text
                          x={node.x}
                          y={65}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight="800"
                          fill={isCurrent ? '#ffffff' : '#0f1f38'}
                        >
                          {node.title}
                        </text>
                        <text
                          x={node.x}
                          y={84}
                          textAnchor="middle"
                          fontSize="9.5"
                          fill={isCurrent ? '#e2eeff' : '#475569'}
                        >
                          {node.sub}
                        </text>
                        <text
                          x={node.x}
                          y={104}
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="800"
                          fill={isCurrent ? '#ffffff' : strokeCol}
                        >
                          {node.badge}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* Live Narration Bar inside SVG */}
                <rect
                  x="20"
                  y="142"
                  width="720"
                  height="34"
                  rx="7"
                  fill={
                    confStep >= 3 && confActor === 'unauthorized'
                      ? '#fef2f2'
                      : confStep >= 3 && confActor === 'authorized'
                      ? '#ecfdf5'
                      : '#eff6ff'
                  }
                  stroke={
                    confStep >= 3 && confActor === 'unauthorized'
                      ? '#fca5a5'
                      : confStep >= 3 && confActor === 'authorized'
                      ? '#6ee7b7'
                      : '#93c5fd'
                  }
                />
                <text
                  x="34"
                  y="163"
                  fontSize="11.5"
                  fontWeight="700"
                  fill={
                    confStep >= 3 && confActor === 'unauthorized'
                      ? '#991b1b'
                      : confStep >= 3 && confActor === 'authorized'
                      ? '#065f46'
                      : '#1e3a8a'
                  }
                >
                  {confStep === 0 &&
                    `Step 1: ${
                      confActor === 'unauthorized' ? 'An unauthorized Guest/Intern' : 'An authorized Registrar/Staff member'
                    } requests a confidential record from ${org.name}.`}
                  {confStep === 1 &&
                    'Step 2 (Authentication): The login gateway verifies identity using password + MFA token.'}
                  {confStep === 2 &&
                    'Step 3 (Authorization): Even after login, RBAC checks whether this specific role has permission for private records.'}
                  {confStep === 3 &&
                    (confActor === 'unauthorized'
                      ? 'Step 4 (DENIED): Role "Guest/Intern" is NOT authorized -> HTTP 403 Forbidden! Request stops here.'
                      : 'Step 4 (GRANTED): Role "Authorized Staff" matches policy -> HTTP 200 OK!')}
                  {confStep === 4 &&
                    (confActor === 'unauthorized'
                      ? 'Step 5 (PROTECTED): Confidential data remains encrypted and unseen. Confidentiality succeeded!'
                      : 'Step 5 (PROTECTED & SERVED): Authorized user securely views the decrypted record over TLS.')}
                </text>
              </svg>
            </div>
          </>
        )}

        {/* ---------- PILLAR 2: INTEGRITY LIVE HASH & TAMPER DETECTION LAB ---------- */}
        {selected === 'integrity' && (
          <>
            <div className="cb-between">
              <div>
                <span className="cb-badge cb-badge-green">
                  <Hash size={11} /> SEE INTEGRITY &amp; HASHING IN ACTION
                </span>
                <h3 style={{ margin: '4px 0 0', fontSize: 16, color: 'var(--navy-950)' }}>
                  Interactive Hash Verification Lab: Edit Even 1 Character &amp; Watch Tamper Detection
                </h3>
              </div>

              <div className="cb-row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-danger"
                  onClick={simulateTamperPreset}
                >
                  <AlertTriangle size={13} /> Simulate Unauthorized Edit
                </button>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-blue"
                  disabled={!isTampered}
                  onClick={() => {
                    setLiveRecordText(originalRecordText);
                    setTamperActionTaken('restored');
                  }}
                >
                  <RotateCcw size={13} /> Restore Verified Original
                </button>
              </div>
            </div>

            {/* Editable Record vs Original Record */}
            <div className="cb-grid-2">
              <div
                style={{
                  background: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  borderRadius: 10,
                  padding: 12,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 800, color: '#047857', marginBottom: 4 }}>
                  1. ORIGINAL SIGNED RECORD (TRUSTED BASELINE)
                </div>
                <div
                  className="cb-mono"
                  style={{
                    background: '#ffffff',
                    padding: '8px 10px',
                    borderRadius: 6,
                    border: '1px solid #a7f3d0',
                    fontSize: 12.5,
                    color: '#065f46',
                  }}
                >
                  {originalRecordText}
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#047857', marginTop: 8 }}>
                  STORED CRYPTOGRAPHIC HASH (FINGERPRINT):
                </div>
                <div
                  className="cb-mono"
                  style={{
                    fontSize: 12,
                    background: '#0f1c2e',
                    color: '#34d399',
                    padding: '6px 9px',
                    borderRadius: 6,
                    marginTop: 3,
                    wordBreak: 'break-all',
                  }}
                >
                  {originalHash}
                </div>
              </div>

              <div
                style={{
                  background: isTampered ? '#fef2f2' : '#f8fbff',
                  border: `1px solid ${isTampered ? '#fca5a5' : 'var(--border-light)'}`,
                  borderRadius: 10,
                  padding: 12,
                }}
              >
                <label
                  htmlFor="live-integrity-input"
                  style={{
                    display: 'block',
                    fontSize: 11,
                    fontWeight: 800,
                    color: isTampered ? '#b91c1c' : 'var(--navy-900)',
                    marginBottom: 4,
                  }}
                >
                  2. LIVE DATABASE RECORD (TRY TYPING OR TAMPERING BELOW!)
                </label>
                <input
                  id="live-integrity-input"
                  className="cb-input cb-mono"
                  style={{
                    fontSize: 12.5,
                    borderColor: isTampered ? '#dc2626' : undefined,
                    color: isTampered ? '#b91c1c' : undefined,
                    fontWeight: isTampered ? 700 : 500,
                  }}
                  value={liveRecordText}
                  onChange={(e) => {
                    setLiveRecordText(e.target.value);
                    setTamperActionTaken('none');
                  }}
                />
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: isTampered ? '#b91c1c' : 'var(--navy-800)',
                    marginTop: 8,
                  }}
                >
                  RECOMPUTED HASH (LIVE):
                </div>
                <div
                  className="cb-mono"
                  style={{
                    fontSize: 12,
                    background: '#0f1c2e',
                    color: isTampered ? '#f87171' : '#34d399',
                    padding: '6px 9px',
                    borderRadius: 6,
                    marginTop: 3,
                    wordBreak: 'break-all',
                  }}
                >
                  {liveHash}
                </div>
              </div>
            </div>

            {/* Visual Hash Comparison Decision Gate */}
            <div
              className={isTampered ? 'cb-card-alert' : 'cb-card-green'}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {isTampered ? (
                  <XCircle size={20} color="#dc2626" />
                ) : (
                  <CheckCircle2 size={20} color="#059669" />
                )}
                <div>
                  <strong style={{ fontSize: 13.5, color: isTampered ? '#991b1b' : '#065f46' }}>
                    {isTampered
                      ? 'INTEGRITY VERIFICATION FAILED — HASH MISMATCH DETECTED!'
                      : tamperActionTaken === 'restored'
                      ? 'VERIFIED RESTORED — HASHES MATCH 100%!'
                      : 'INTEGRITY VERIFIED — HASHES MATCH IDENTICALLY'}
                  </strong>
                  <div style={{ fontSize: 12.5, color: isTampered ? '#7f1d1d' : '#065f46' }}>
                    {isTampered
                      ? 'Notice the avalanche effect: even a tiny edit completely changed the hash fingerprint! The system automatically blocks the tampered record and alerts administrators.'
                      : 'Original hash equals recomputed hash. Try clicking "Simulate Unauthorized Edit" or changing a single digit above to watch the hash flip.'}
                  </div>
                </div>
              </div>

              {isTampered && (
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-primary"
                  onClick={() => setTamperActionTaken('quarantined')}
                >
                  <ShieldCheck size={13} /> Block &amp; Quarantine Tampered Row
                </button>
              )}
            </div>

            {tamperActionTaken === 'quarantined' && isTampered && (
              <div className="cb-card-blue" style={{ fontSize: 12.5 }}>
                <strong>Detection Decision Applied:</strong> Tampered row quarantined before publication, forensic audit log captured, and admin notified to restore verified original record.
              </div>
            )}
          </>
        )}

        {/* ---------- PILLAR 3: AVAILABILITY LIVE FAILOVER & RECOVERY ARCHITECTURE ---------- */}
        {selected === 'availability' && (
          <>
            <div className="cb-between">
              <div>
                <span className="cb-badge cb-badge-amber">
                  <Server size={11} /> SEE AVAILABILITY &amp; FAILOVER IN ACTION
                </span>
                <h3 style={{ margin: '4px 0 0', fontSize: 16, color: 'var(--navy-950)' }}>
                  Visual Architecture: Service Failure → Automated Failover → Restoration
                </h3>
              </div>

              <div className="cb-row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className={`cb-btn cb-btn-sm ${availRedundancyOn ? 'cb-btn-blue' : ''}`}
                  onClick={() => {
                    setAvailRedundancyOn((v) => !v);
                    setAvailStage('normal');
                  }}
                >
                  <Cpu size={13} /> Failover &amp; Backup: {availRedundancyOn ? 'ENABLED' : 'OFF'}
                </button>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-danger"
                  onClick={triggerAvailabilityFailure}
                >
                  <AlertTriangle size={13} /> 1. Crash Primary Server
                </button>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-primary"
                  onClick={triggerAvailabilityRecovery}
                >
                  <RefreshCw size={13} /> 2. Trigger Failover &amp; Recover
                </button>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm"
                  onClick={() => setAvailStage('normal')}
                >
                  <RotateCcw size={13} /> Reset Normal
                </button>
              </div>
            </div>

            {/* Interactive SVG Failover & DR Architecture */}
            <div className="cb-svg-canvas" style={{ padding: 10 }}>
              <svg
                viewBox="0 0 760 225"
                width="100%"
                style={{ display: 'block', minHeight: 195 }}
                role="img"
                aria-label="Availability disaster recovery and failover architecture"
              >
                {/* Authorized Users */}
                <rect x="24" y="72" width="132" height="66" rx="10" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.8" />
                <text x="90" y="99" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#0f1f38">
                  Authorized Users
                </text>
                <text x="90" y="117" textAnchor="middle" fontSize="9.5" fill="#475569">
                  {availStage === 'failure' ? 'Seeing 503 Error!' : 'Active Requests'}
                </text>

                {/* Traffic Line: Users -> Load Balancer */}
                <line
                  x1="156"
                  y1="105"
                  x2="232"
                  y2="105"
                  stroke={availStage === 'failure' ? '#dc2626' : '#2563eb'}
                  strokeWidth="3"
                  className={availStage === 'failure' ? undefined : 'cb-svg-flow-fast'}
                />

                {/* Load Balancer / Traffic Router */}
                <rect
                  x="232"
                  y="72"
                  width="148"
                  height="66"
                  rx="10"
                  fill={availStage === 'failover' ? '#fffbeb' : '#0f2544'}
                  stroke={availStage === 'failover' ? '#d97706' : '#1d4ed8'}
                  strokeWidth="2"
                />
                <text
                  x="306"
                  y="98"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill={availStage === 'failover' ? '#92400e' : '#ffffff'}
                >
                  Load Balancer
                </text>
                <text
                  x="306"
                  y="116"
                  textAnchor="middle"
                  fontSize="9.5"
                  fill={availStage === 'failover' ? '#b45309' : '#93c5fd'}
                >
                  {availStage === 'normal'
                    ? 'Routing → Primary A'
                    : availStage === 'failure'
                    ? 'Primary A Unreachable!'
                    : availStage === 'failover'
                    ? 'Rerouting → Standby B...'
                    : 'Active → Standby B'}
                </text>

                {/* Path to Primary Server A (Top Right) */}
                <line
                  x1="380"
                  y1="92"
                  x2="462"
                  y2="52"
                  stroke={availStage === 'normal' ? '#059669' : '#dc2626'}
                  strokeWidth={availStage === 'normal' ? 3 : 2}
                  strokeDasharray={availStage === 'normal' ? undefined : '4 4'}
                  className={availStage === 'normal' ? 'cb-svg-flow-fast' : undefined}
                />

                {/* Primary Server Node A */}
                <rect
                  x="462"
                  y="18"
                  width="146"
                  height="66"
                  rx="10"
                  fill={availStage === 'normal' ? '#ecfdf5' : '#fef2f2'}
                  stroke={availStage === 'normal' ? '#059669' : '#dc2626'}
                  strokeWidth="2"
                />
                <text x="535" y="45" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f1f38">
                  Primary Server A
                </text>
                <text
                  x="535"
                  y="64"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="800"
                  fill={availStage === 'normal' ? '#047857' : '#dc2626'}
                >
                  {availStage === 'normal' ? 'ONLINE (99.98%)' : 'OFFLINE / CRASHED'}
                </text>

                {/* Path to Standby Server B (Bottom Right) */}
                <line
                  x1="380"
                  y1="118"
                  x2="462"
                  y2="150"
                  stroke={
                    !availRedundancyOn
                      ? '#cbd5e1'
                      : availStage === 'failover'
                      ? '#d97706'
                      : availStage === 'restored'
                      ? '#059669'
                      : '#94a3b8'
                  }
                  strokeWidth={availStage === 'failover' || availStage === 'restored' ? 3 : 1.6}
                  className={
                    availStage === 'failover' || availStage === 'restored'
                      ? 'cb-svg-flow-fast'
                      : undefined
                  }
                />

                {/* Standby Failover Server Node B */}
                <rect
                  x="462"
                  y="118"
                  width="146"
                  height="66"
                  rx="10"
                  fill={
                    !availRedundancyOn
                      ? '#f1f5f9'
                      : availStage === 'restored'
                      ? '#ecfdf5'
                      : availStage === 'failover'
                      ? '#fffbeb'
                      : '#ffffff'
                  }
                  stroke={
                    !availRedundancyOn
                      ? '#cbd5e1'
                      : availStage === 'restored'
                      ? '#059669'
                      : availStage === 'failover'
                      ? '#d97706'
                      : '#64748b'
                  }
                  strokeWidth="2"
                  strokeDasharray={!availRedundancyOn ? '5 4' : undefined}
                />
                <text x="535" y="145" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f1f38">
                  Standby Node B
                </text>
                <text
                  x="535"
                  y="164"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  fill={
                    !availRedundancyOn
                      ? '#64748b'
                      : availStage === 'restored'
                      ? '#047857'
                      : availStage === 'failover'
                      ? '#b45309'
                      : '#475569'
                  }
                >
                  {!availRedundancyOn
                    ? 'NOT DEPLOYED (OFF)'
                    : availStage === 'restored'
                    ? 'ACTIVE — RESTORED!'
                    : availStage === 'failover'
                    ? 'FAILING OVER...'
                    : 'HOT STANDBY READY'}
                </text>

                {/* Offline Backup Vault */}
                <line
                  x1="608"
                  y1="150"
                  x2="646"
                  y2="150"
                  stroke={availRedundancyOn ? '#2563eb' : '#cbd5e1'}
                  strokeWidth="2"
                  className={availStage === 'failover' ? 'cb-svg-flow-fast' : undefined}
                />
                <rect
                  x="646"
                  y="118"
                  width="96"
                  height="66"
                  rx="10"
                  fill={availRedundancyOn ? '#eff6ff' : '#f1f5f9'}
                  stroke={availRedundancyOn ? '#2563eb' : '#cbd5e1'}
                  strokeWidth="1.8"
                />
                <text x="694" y="145" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f1f38">
                  3-2-1 Backup
                </text>
                <text x="694" y="163" textAnchor="middle" fontSize="9" fill="#475569">
                  {availRedundancyOn ? 'Synced & Clean' : 'Disabled'}
                </text>

                {/* Status Bar */}
                <rect
                  x="20"
                  y="194"
                  width="722"
                  height="25"
                  rx="6"
                  fill={
                    availStage === 'failure'
                      ? '#fef2f2'
                      : availStage === 'failover'
                      ? '#fffbeb'
                      : '#ecfdf5'
                  }
                />
                <text
                  x="32"
                  y="211"
                  fontSize="11"
                  fontWeight="700"
                  fill={
                    availStage === 'failure'
                      ? '#991b1b'
                      : availStage === 'failover'
                      ? '#92400e'
                      : '#065f46'
                  }
                >
                  {availStage === 'normal' &&
                    'NORMAL STATE: Primary Server A serves all authorized users cleanly with low latency.'}
                  {availStage === 'failure' &&
                    (availRedundancyOn
                      ? 'OUTAGE DETECTED: Primary Server A crashed! Click "2. Trigger Failover & Recover" to route users to Standby Node B.'
                      : 'CRITICAL OUTAGE (503 DOWN): Primary Server A crashed AND Failover/Backups are OFF! Turn Failover ENABLED to recover.')}
                  {availStage === 'failover' &&
                    'RECOVERING: Load balancer detecting failure, syncing latest 3-2-1 Backup snapshot to Standby Node B...'}
                  {availStage === 'restored' &&
                    'SERVICE RESTORED: Standby Node B is live! Authorized users seamlessly continue working despite Primary A crashing.'}
                </text>
              </svg>
            </div>
          </>
        )}
      </div>

      {/* =====================================================================
          PRIORITY 3: INTERACTIVE BALANCE & TRADE-OFFS SIMULATOR
          ===================================================================== */}
      {showTradeoff && (
        <div className="cb-card-blue cb-stack">
          <div className="cb-between">
            <div>
              <strong style={{ fontSize: 15, color: 'var(--navy-950)' }}>
                <Scale size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                CIA Relationship Lab — How One Security Decision Affects All Three Pillars
              </strong>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                Select an architectural decision below and observe how Confidentiality, Integrity,
                and Availability rise or drop together.
              </div>
            </div>
          </div>

          <div className="cb-row" style={{ gap: 6 }}>
            {TRADEOFF_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`cb-btn cb-btn-sm ${
                  tradeoffId === preset.id ? 'cb-btn-primary' : ''
                }`}
                onClick={() => setTradeoffId(preset.id)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="cb-grid-3" style={{ gap: 12 }}>
            {[
              { name: 'Confidentiality', val: activeTradeoff.c, color: '#1d4ed8' },
              { name: 'Integrity', val: activeTradeoff.i, color: '#047857' },
              { name: 'Availability', val: activeTradeoff.a, color: '#b45309' },
            ].map((bar) => (
              <div
                key={bar.name}
                style={{
                  background: '#ffffff',
                  border: '1px solid #cbdcf3',
                  borderRadius: 8,
                  padding: 11,
                }}
              >
                <div className="cb-between" style={{ marginBottom: 4 }}>
                  <strong style={{ fontSize: 12.5, color: 'var(--navy-950)' }}>{bar.name}</strong>
                  <strong
                    style={{
                      fontSize: 15,
                      color: bar.val < 45 ? '#dc2626' : bar.color,
                    }}
                  >
                    {bar.val}%
                  </strong>
                </div>
                <div className="cb-progress-track">
                  <div
                    className="cb-progress-fill"
                    style={{
                      width: `${bar.val}%`,
                      background: bar.val < 45 ? '#dc2626' : bar.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              background: '#ffffff',
              borderRadius: 8,
              padding: '10px 12px',
              border: '1px solid #cbdcf3',
              fontSize: 13,
            }}
          >
            <div>
              <strong>Decision:</strong> {activeTradeoff.decisionSummary}
            </div>
            <div style={{ color: 'var(--text-secondary)', marginTop: 4 }}>
              <strong>System Impact:</strong> {activeTradeoff.effectNote}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          PRIORITY 4: STUDENT DECISION-MAKING MINI-LAB INSIDE SCENE 3
          ===================================================================== */}
      <div className="cb-card cb-stack" style={{ borderTop: '3px solid var(--navy-800)' }}>
        <div className="cb-between">
          <div>
            <span className="cb-badge cb-badge-navy">
              <Sparkles size={11} /> STUDENT DECISION CHECKPOINT
            </span>
            <h3 style={{ margin: '4px 0 0', fontSize: 15.5, color: 'var(--navy-950)' }}>
              You Decide: Identify the Risk &amp; Apply the Right Control
            </h3>
          </div>
          <div className="cb-row" style={{ gap: 5 }}>
            {MINI_DECISIONS.map((d, i) => (
              <button
                key={d.id}
                type="button"
                className={`cb-btn cb-btn-sm ${decisionIdx === i ? 'cb-btn-primary' : ''}`}
                onClick={() => {
                  setDecisionIdx(i);
                  setPickedPillar(null);
                  setPickedControlId(null);
                  setDecisionEvaluated(false);
                }}
              >
                Scenario {i + 1}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            background: '#f8fbff',
            border: '1px solid var(--border-light)',
            borderLeft: '4px solid var(--blue-600)',
            borderRadius: 8,
            padding: '10px 12px',
            fontSize: 13.5,
            color: 'var(--navy-950)',
          }}
        >
          <strong>Situation:</strong> {activeDecision.situation}
        </div>

        <div className="cb-grid-2">
          <div className="cb-stack-sm">
            <strong style={{ fontSize: 12.5, color: 'var(--navy-900)' }}>
              1. Which security property is primarily at risk?
            </strong>
            <div className="cb-row" style={{ gap: 6 }}>
              {(['confidentiality', 'integrity', 'availability'] as CiaPillar[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  disabled={decisionEvaluated}
                  className={`cb-btn cb-btn-sm ${pickedPillar === p ? 'cb-btn-blue' : ''}`}
                  onClick={() => setPickedPillar(p)}
                >
                  {CIA_TRIAD_DETAILS[p].name}
                </button>
              ))}
            </div>
          </div>

          <div className="cb-stack-sm">
            <strong style={{ fontSize: 12.5, color: 'var(--navy-900)' }}>
              2. What control would you apply?
            </strong>
            {activeDecision.controls.map((ctrl) => (
              <label
                key={ctrl.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  padding: '7px 10px',
                  borderRadius: 7,
                  border: `1px solid ${
                    pickedControlId === ctrl.id ? '#2563eb' : 'var(--border-light)'
                  }`,
                  background: pickedControlId === ctrl.id ? '#eff6ff' : '#ffffff',
                  fontSize: 12.5,
                  cursor: decisionEvaluated ? 'default' : 'pointer',
                }}
              >
                <input
                  type="radio"
                  name="scene3-decision-ctrl"
                  disabled={decisionEvaluated}
                  checked={pickedControlId === ctrl.id}
                  onChange={() => setPickedControlId(ctrl.id)}
                  style={{ marginTop: 2 }}
                />
                <span>{ctrl.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="cb-row">
          {!decisionEvaluated ? (
            <button
              type="button"
              className="cb-btn cb-btn-primary"
              disabled={!pickedPillar || !pickedControlId}
              onClick={() => setDecisionEvaluated(true)}
            >
              Apply Decision &amp; Observe Result
            </button>
          ) : (
            <button
              type="button"
              className="cb-btn"
              onClick={() => {
                setPickedPillar(null);
                setPickedControlId(null);
                setDecisionEvaluated(false);
              }}
            >
              <RotateCcw size={13} /> Try Again
            </button>
          )}
        </div>

        {decisionEvaluated && chosenControlObj && (
          <div
            className={
              decisionPillarCorrect && decisionControlCorrect ? 'cb-card-green' : 'cb-card-alert'
            }
            style={{ fontSize: 13 }}
          >
            <div style={{ fontWeight: 700, marginBottom: 4 }}>
              {decisionPillarCorrect && decisionControlCorrect
                ? 'Excellent Security Decision — Threat Neutralized!'
                : 'Review Your Decision Outcome:'}
            </div>
            <div>
              • <strong>Property Check:</strong>{' '}
              {decisionPillarCorrect
                ? `Correct — ${CIA_TRIAD_DETAILS[activeDecision.pillar].name} was the primary property at risk.`
                : `You picked ${pickedPillar}, but the primary property at risk here is ${CIA_TRIAD_DETAILS[activeDecision.pillar].name}.`}
            </div>
            <div style={{ marginTop: 3 }}>
              • <strong>Control Outcome:</strong> {chosenControlObj.outcome}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
