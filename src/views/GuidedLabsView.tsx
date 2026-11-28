import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, FlaskConical, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LABS_CATALOG } from '../data/labsData';
import {
  Lab01SearchIntel,
  Lab02InternetResearch,
  Lab03SocialOsint,
  Lab04WhoisIntel,
  Lab05DnsFootprinting,
} from '../components/labs/LabsPart1';
import {
  Lab06NetworkRoute,
  Lab07EmailHeaders,
  Lab08ReconWorkflow,
  Lab09AiFootprinting,
} from '../components/labs/LabsPart2';

export const GuidedLabsView: React.FC = () => {
  const { state, navigate, updateLabProgress } = useApp();
  const activeLabId = state.navigation.currentLabId || 'lab-01';
  const activeLab = LABS_CATALOG.find((l) => l.id === activeLabId) || LABS_CATALOG[0];
  const progress = state.labProgress[activeLab.id] ?? {
    started: false,
    completed: false,
    completedSteps: [],
    actionsCount: 0,
    notes: '',
    submittedAnswers: {},
    score: 0,
    lastUpdated: null,
  };

  const [banner, setBanner] = useState<string | null>(null);

  const markStep = (stepId: string) => {
    updateLabProgress(activeLab.id, (prev) => {
      const nextSteps = prev.completedSteps.includes(stepId)
        ? prev.completedSteps
        : [...prev.completedSteps, stepId];
      const allDone = activeLab.requiredSteps.every((rs) => nextSteps.includes(rs.id));
      const score = Math.round((nextSteps.length / activeLab.requiredSteps.length) * 100);
      return {
        ...prev,
        completedSteps: nextSteps,
        actionsCount: prev.actionsCount + 1,
        score,
        completed: allDone || prev.completed,
      };
    });
  };

  const handleCaptureBanner = (msg: string) => {
    setBanner(msg);
    window.setTimeout(() => setBanner(null), 5000);
  };

  const labIdx = LABS_CATALOG.findIndex((l) => l.id === activeLab.id);
  const nextLab = LABS_CATALOG[labIdx + 1];

  return (
    <div className="cb-stack">
      <div className="cb-page-header">
        <div>
          <h1 className="cb-page-title">
            Guided Practicals — 9 Supplementary CyberBodha Labs
            <span className="cb-badge cb-badge-supp">CyberBodha Supplementary — Not Official EC-Council Labs</span>
          </h1>
          <p className="cb-page-subtitle">
            Hands-on offline simulations using fictional target Atlas Meridian Systems (<code className="cb-mono">atlasmeridian.example</code>). Complete all required steps in each lab to unlock practical competency evidence.
          </p>
        </div>
        <button type="button" className="cb-btn cb-btn-primary btn-sm" onClick={() => navigate('workspace')}>
          Go to Recon Workspace &amp; CB-RECON-01 <ArrowRight size={14} />
        </button>
      </div>

      {banner && (
        <div className="cb-card-green cb-between">
          <strong>{banner}</strong>
          <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('portfolio')}>
            View Evidence Portfolio
          </button>
        </div>
      )}

      <div className="cb-split-left">
        {/* Left Lab Directory */}
        <div className="cb-card cb-stack-sm">
          <div className="cb-label">Supplementary Lab Decomposition (9)</div>
          {LABS_CATALOG.map((lab) => {
            const lp = state.labProgress[lab.id];
            const isSel = lab.id === activeLab.id;
            return (
              <button
                key={lab.id}
                type="button"
                className={`cb-nav-item ${isSel ? 'active' : ''}`}
                onClick={() => navigate('labs', { labId: lab.id })}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <strong>{lab.number}</strong> {lab.title}
                </span>
                <span className={`cb-nav-badge ${lp?.completed ? 'done' : ''}`}>
                  {lp?.completed ? 'Done' : `${lp?.completedSteps?.length || 0}/${lab.requiredSteps.length}`}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Active Lab Workspace */}
        <div className="cb-stack">
          {/* Lab Header & Completion Criteria */}
          <div className="cb-card cb-stack-sm">
            <div className="cb-between">
              <div className="cb-row">
                <FlaskConical size={18} color="#1d4ed8" />
                <h2 style={{ margin: 0, fontSize: 18 }}>
                  {activeLab.number} — {activeLab.title}
                </h2>
                <span className="cb-badge cb-badge-supp">{activeLab.provenanceLabel}</span>
              </div>
              {progress.completed ? (
                <span className="cb-badge cb-badge-green">
                  <CheckCircle2 size={12} /> Lab Completed (100%)
                </span>
              ) : (
                <span className="cb-badge cb-badge-blue">
                  Progress: {progress.completedSteps.length}/{activeLab.requiredSteps.length} Steps
                </span>
              )}
            </div>

            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldAlert size={14} color="#b45309" />
              <span>{activeLab.safetyNotice}</span>
            </div>

            <div className="cb-grid-2" style={{ marginTop: 4 }}>
              <div className="cb-card-blue" style={{ padding: 10 }}>
                <div className="cb-label">Learning Objectives</div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5 }}>
                  {activeLab.objectives.map((o) => <li key={o}>{o}</li>)}
                </ul>
              </div>
              <div className="cb-card" style={{ padding: 10 }}>
                <div className="cb-label">Completion Criteria (Auto-Tracked)</div>
                <div className="cb-stack-sm" style={{ fontSize: 12.5 }}>
                  {activeLab.requiredSteps.map((rs) => {
                    const done = progress.completedSteps.includes(rs.id);
                    return (
                      <div key={rs.id} className="cb-row" style={{ gap: 6 }}>
                        <CheckCircle2 size={14} color={done ? '#059669' : '#cbd5e1'} />
                        <span style={{ color: done ? '#047857' : 'var(--text-secondary)', fontWeight: done ? 600 : 400 }}>
                          {rs.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Active Interactive Lab Body */}
          {activeLab.id === 'lab-01' && (
            <Lab01SearchIntel markStep={markStep} completedSteps={progress.completedSteps} onCaptureBanner={handleCaptureBanner} />
          )}
          {activeLab.id === 'lab-02' && (
            <Lab02InternetResearch markStep={markStep} completedSteps={progress.completedSteps} onCaptureBanner={handleCaptureBanner} />
          )}
          {activeLab.id === 'lab-03' && (
            <Lab03SocialOsint markStep={markStep} completedSteps={progress.completedSteps} onCaptureBanner={handleCaptureBanner} />
          )}
          {activeLab.id === 'lab-04' && (
            <Lab04WhoisIntel markStep={markStep} completedSteps={progress.completedSteps} onCaptureBanner={handleCaptureBanner} />
          )}
          {activeLab.id === 'lab-05' && (
            <Lab05DnsFootprinting markStep={markStep} completedSteps={progress.completedSteps} onCaptureBanner={handleCaptureBanner} />
          )}
          {activeLab.id === 'lab-06' && (
            <Lab06NetworkRoute markStep={markStep} completedSteps={progress.completedSteps} onCaptureBanner={handleCaptureBanner} />
          )}
          {activeLab.id === 'lab-07' && (
            <Lab07EmailHeaders markStep={markStep} completedSteps={progress.completedSteps} onCaptureBanner={handleCaptureBanner} />
          )}
          {activeLab.id === 'lab-08' && (
            <Lab08ReconWorkflow markStep={markStep} completedSteps={progress.completedSteps} onCaptureBanner={handleCaptureBanner} />
          )}
          {activeLab.id === 'lab-09' && (
            <Lab09AiFootprinting markStep={markStep} completedSteps={progress.completedSteps} onCaptureBanner={handleCaptureBanner} />
          )}

          {/* Persistent Analyst Notes + Next Lab */}
          <div className="cb-card cb-stack-sm">
            <div className="cb-between">
              <label className="cb-label" style={{ margin: 0 }}>
                Analyst Lab Notes (Auto-Saved Locally for {activeLab.number})
              </label>
              {nextLab && (
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-primary"
                  onClick={() => navigate('labs', { labId: nextLab.id })}
                >
                  Next: {nextLab.number} <ArrowRight size={13} />
                </button>
              )}
            </div>
            <textarea
              className="cb-textarea"
              rows={2}
              placeholder="Record observations, caveats, or questions for class discussion..."
              value={progress.notes}
              onChange={(e) =>
                updateLabProgress(activeLab.id, (prev) => ({ ...prev, notes: e.target.value }))
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};
