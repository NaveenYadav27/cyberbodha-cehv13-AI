import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  EyeOff,
  FileWarning,
  Pause,
  Play,
  RotateCcw,
  ServerCrash,
  StepForward,
} from 'lucide-react';
import {
  CiaPillar,
  OrgScenarioConfig,
  PilotLanguage,
} from '../../types/module01Pilot';

interface Props {
  org: OrgScenarioConfig;
  language: PilotLanguage;
  inspectedIncidents: CiaPillar[];
  onInspectIncident: (pillar: CiaPillar) => void;
  initialIncident?: CiaPillar;
}

export const Scene2Incidents: React.FC<Props> = ({
  org,
  language,
  inspectedIncidents,
  onInspectIncident,
  initialIncident,
}) => {
  const [activePillar, setActivePillar] = useState<CiaPillar>(initialIncident || 'confidentiality');
  const [stageIdx, setStageIdx] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);

  const incident = org.incidents[activePillar];
  const currentStage = incident.stages[stageIdx] || incident.stages[0];

  useEffect(() => {
    onInspectIncident(activePillar);
  }, [activePillar]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStageIdx((prev) => {
        if (prev >= incident.stages.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2400);
    return () => window.clearInterval(timer);
  }, [playing, incident.stages.length]);

  const switchIncident = (pillar: CiaPillar) => {
    setActivePillar(pillar);
    setStageIdx(0);
    setPlaying(false);
    onInspectIncident(pillar);
  };

  const stateColor = (st: string) => {
    if (st === 'breach') return '#dc2626';
    if (st === 'warning') return '#d97706';
    if (st === 'detect') return '#1d4ed8';
    if (st === 'recover') return '#059669';
    return '#17365d';
  };

  const stateBg = (st: string) => {
    if (st === 'breach') return '#fef2f2';
    if (st === 'warning') return '#fffbeb';
    if (st === 'detect') return '#eff6ff';
    if (st === 'recover') return '#ecfdf5';
    return '#f8fbff';
  };

  const tabs: { pillar: CiaPillar; code: string; label: string; icon: React.ReactNode }[] = [
    {
      pillar: 'confidentiality',
      code: 'Incident A',
      label: 'Confidentiality Failure',
      icon: <EyeOff size={15} />,
    },
    {
      pillar: 'integrity',
      code: 'Incident B',
      label: 'Integrity Failure',
      icon: <FileWarning size={15} />,
    },
    {
      pillar: 'availability',
      code: 'Incident C',
      label: 'Availability Failure',
      icon: <ServerCrash size={15} />,
    },
  ];

  return (
    <div className="cb-stack cb-m01-scene-enter">
      {/* Incident Selector Tabs */}
      <div className="cb-grid-3">
        {tabs.map((tab) => {
          const isActive = activePillar === tab.pillar;
          const seen = inspectedIncidents.includes(tab.pillar);
          return (
            <button
              key={tab.pillar}
              type="button"
              onClick={() => switchIncident(tab.pillar)}
              className="cb-card"
              style={{
                cursor: 'pointer',
                textAlign: 'left',
                padding: '12px 14px',
                borderColor: isActive ? '#1d4ed8' : 'var(--border-light)',
                background: isActive ? '#eff6ff' : '#ffffff',
                boxShadow: isActive ? '0 0 0 2px rgba(37, 99, 235, 0.2)' : undefined,
              }}
            >
              <div className="cb-between" style={{ marginBottom: 4 }}>
                <span className={`cb-badge ${isActive ? 'cb-badge-blue' : 'cb-badge-navy'}`}>
                  {tab.icon} {tab.code}
                </span>
                {seen && <CheckCircle2 size={14} color="#059669" />}
              </div>
              <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--navy-950)' }}>
                {tab.label}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                {org.name}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Incident Visual Stage */}
      <div className="cb-card">
        <div className="cb-between" style={{ marginBottom: 10 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, color: 'var(--navy-950)' }}>
              {incident.title}
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
              {incident.headline[language]}
            </p>
          </div>
          <div className="cb-row" style={{ gap: 6 }}>
            <button
              type="button"
              className="cb-btn cb-btn-sm cb-btn-blue"
              onClick={() => {
                if (stageIdx >= incident.stages.length - 1) setStageIdx(0);
                setPlaying((p) => !p);
              }}
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
              {playing ? 'Pause' : 'Auto-Play'}
            </button>
            <button
              type="button"
              className="cb-btn cb-btn-sm"
              onClick={() => {
                setPlaying(false);
                setStageIdx((prev) => (prev + 1) % incident.stages.length);
              }}
            >
              <StepForward size={13} /> Next Step
            </button>
            <button
              type="button"
              className="cb-btn cb-btn-sm"
              onClick={() => {
                setPlaying(false);
                setStageIdx(0);
              }}
            >
              <RotateCcw size={13} /> Replay
            </button>
          </div>
        </div>

        {/* Animated SVG Event Flow Timeline */}
        <div className="cb-svg-canvas" style={{ padding: 10, marginBottom: 12 }}>
          <svg
            viewBox="0 0 760 190"
            width="100%"
            style={{ display: 'block', minHeight: 165 }}
            role="img"
            aria-label={`${incident.title} animated event flow`}
          >
            {/* Horizontal connecting arrows */}
            {incident.stages.map((st, idx) => {
              if (idx === incident.stages.length - 1) return null;
              const count = incident.stages.length;
              const spacing = 700 / count;
              const x1 = 30 + idx * spacing + spacing / 2 + 44;
              const x2 = 30 + (idx + 1) * spacing + spacing / 2 - 44;
              const reached = idx < stageIdx;
              const activeEdge = idx === stageIdx - 1 || idx === stageIdx;
              return (
                <line
                  key={st.id + '-edge'}
                  x1={x1}
                  y1={76}
                  x2={x2}
                  y2={76}
                  stroke={
                    reached
                      ? stateColor(incident.stages[idx + 1].systemState)
                      : '#cbd5e1'
                  }
                  strokeWidth={activeEdge ? 3 : 2}
                  className={activeEdge ? 'cb-svg-flow-fast' : undefined}
                />
              );
            })}

            {/* Step Nodes */}
            {incident.stages.map((st, idx) => {
              const count = incident.stages.length;
              const spacing = 700 / count;
              const cx = 30 + idx * spacing + spacing / 2;
              const cy = 76;
              const isCurrent = idx === stageIdx;
              const isPast = idx < stageIdx;
              const col = stateColor(st.systemState);

              return (
                <g
                  key={st.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setPlaying(false);
                    setStageIdx(idx);
                  }}
                >
                  {isCurrent && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={31}
                      fill="none"
                      stroke={col}
                      strokeWidth="2.5"
                      className="cb-svg-pulse"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={25}
                    fill={isCurrent ? col : isPast ? stateBg(st.systemState) : '#ffffff'}
                    stroke={isCurrent || isPast ? col : '#cbd5e1'}
                    strokeWidth={isCurrent ? 2.5 : 1.6}
                  />
                  <text
                    x={cx}
                    y={cy + 4}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="800"
                    fill={isCurrent ? '#ffffff' : isPast ? col : '#64748b'}
                  >
                    {st.stepNumber}
                  </text>
                  <text
                    x={cx}
                    y={122}
                    textAnchor="middle"
                    fontSize="10.2"
                    fontWeight={isCurrent ? '700' : '600'}
                    fill={isCurrent ? '#0f1f38' : '#475569'}
                  >
                    {st.title.length > 18 ? st.title.slice(0, 17) + '…' : st.title}
                  </text>
                  <text
                    x={cx}
                    y={138}
                    textAnchor="middle"
                    fontSize="9"
                    fill={col}
                    fontWeight="700"
                  >
                    {st.systemState.toUpperCase()}
                  </text>
                </g>
              );
            })}

            {/* Bottom Live Telemetry Bar */}
            <rect
              x="24"
              y="154"
              width="712"
              height="28"
              rx="6"
              fill={stateBg(currentStage.systemState)}
              stroke={stateColor(currentStage.systemState)}
            />
            <text
              x="38"
              y="172"
              fontSize="11"
              fontWeight="700"
              fill={stateColor(currentStage.systemState)}
            >
              STEP {currentStage.stepNumber}/{incident.stages.length}: {currentStage.technicalDetail}
            </text>
          </svg>
        </div>

        {/* Active Stage Detail Card */}
        <div
          style={{
            background: stateBg(currentStage.systemState),
            border: `1px solid ${stateColor(currentStage.systemState)}44`,
            borderLeft: `4px solid ${stateColor(currentStage.systemState)}`,
            borderRadius: 10,
            padding: 14,
          }}
        >
          <div className="cb-between" style={{ marginBottom: 6 }}>
            <strong style={{ fontSize: 14.5, color: 'var(--navy-950)' }}>
              Stage {currentStage.stepNumber}: {currentStage.title} — {currentStage.actor}
            </strong>
            <span
              className="cb-badge"
              style={{
                background: `${stateColor(currentStage.systemState)}1f`,
                color: stateColor(currentStage.systemState),
              }}
            >
              {currentStage.systemState.toUpperCase()}
            </span>
          </div>
          <p style={{ margin: '0 0 8px', fontSize: 13.5, color: 'var(--text-primary)' }}>
            {currentStage.summary[language]}
          </p>

          {/* Visual Record Diff for Integrity Failure */}
          {(currentStage.visualDataBefore || currentStage.visualDataAfter) && (
            <div className="cb-grid-2" style={{ marginTop: 10 }}>
              {currentStage.visualDataBefore && (
                <div
                  style={{
                    background: '#ffffff',
                    border: '1px solid #a7f3d0',
                    borderRadius: 8,
                    padding: '8px 10px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                  }}
                >
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#047857', marginBottom: 3 }}>
                    ORIGINAL VERIFIED RECORD
                  </div>
                  {currentStage.visualDataBefore}
                </div>
              )}
              {currentStage.visualDataAfter && (
                <div
                  style={{
                    background: '#fef2f2',
                    border: '1px solid #fca5a5',
                    borderRadius: 8,
                    padding: '8px 10px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                    color: '#b91c1c',
                    fontWeight: 700,
                  }}
                >
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#b91c1c', marginBottom: 3 }}>
                    UNAUTHORIZED MODIFIED RECORD
                  </div>
                  {currentStage.visualDataAfter}
                </div>
              )}
            </div>
          )}

          {/* Availability Service Status Meter */}
          {activePillar === 'availability' && (
            <div
              style={{
                marginTop: 10,
                background: '#ffffff',
                border: '1px solid var(--border-light)',
                borderRadius: 8,
                padding: '9px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--navy-900)' }}>
                Live Service Availability Meter:
              </div>
              <div style={{ flex: 1, minWidth: 160 }}>
                <div className="cb-progress-track">
                  <div
                    className={`cb-progress-fill ${
                      currentStage.systemState === 'breach'
                        ? ''
                        : currentStage.systemState === 'detect'
                        ? 'amber'
                        : 'green'
                    }`}
                    style={{
                      width:
                        currentStage.systemState === 'breach'
                          ? '8%'
                          : currentStage.systemState === 'detect'
                          ? '55%'
                          : '100%',
                      background:
                        currentStage.systemState === 'breach' ? '#dc2626' : undefined,
                    }}
                  />
                </div>
              </div>
              <span
                className={`cb-badge ${
                  currentStage.systemState === 'breach'
                    ? 'cb-badge-red'
                    : currentStage.systemState === 'detect'
                    ? 'cb-badge-amber'
                    : 'cb-badge-green'
                }`}
              >
                {currentStage.systemState === 'breach'
                  ? 'OUTAGE (503 DOWN)'
                  : currentStage.systemState === 'detect'
                  ? 'RECOVERING (FAILOVER)'
                  : 'ONLINE (HEALTHY)'}
              </span>
            </div>
          )}
        </div>

        {/* Takeaway Impact Strip */}
        <div
          className="cb-card-alert"
          style={{ marginTop: 12, display: 'flex', alignItems: 'flex-start', gap: 10 }}
        >
          <AlertTriangle size={17} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong style={{ fontSize: 12.5, color: '#991b1b' }}>
              Key Impact Summary ({incident.code}):
            </strong>{' '}
            <span style={{ fontSize: 13, color: '#7f1d1d' }}>
              {incident.impactSummary[language]}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
