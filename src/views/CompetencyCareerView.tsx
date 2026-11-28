import React, { useState } from 'react';
import { ArrowRight, Award, BookMarked, Briefcase, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAREER_ROLES, KNOWLEDGE_SOURCES } from '../data/careerAndSources';

export const CompetencyCareerView: React.FC = () => {
  const { state, metrics, navigate } = useApp();
  const [selectedCompId, setSelectedCompId] = useState(metrics.competencies[0].id);
  const [selectedRoleId, setSelectedRoleId] = useState(CAREER_ROLES[0].id);
  const [sourceFilter, setSourceFilter] = useState<string>('All');

  const selectedComp =
    metrics.competencies.find((c) => c.id === selectedCompId) || metrics.competencies[0];
  const selectedRole = CAREER_ROLES.find((r) => r.id === selectedRoleId) || CAREER_ROLES[0];

  // Interactive Radar Chart geometry (9 axes)
  const cx = 190;
  const cy = 165;
  const maxR = 112;
  const count = metrics.competencies.length;
  const pointFor = (idx: number, pct: number) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    const r = (maxR * Math.max(8, pct)) / 100;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };
  const polygonPoints = metrics.competencies
    .map((c, idx) => {
      const pt = pointFor(idx, c.score);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const statusBadgeClass = (st: string) =>
    st === 'Independently demonstrated'
      ? 'cb-badge-green'
      : st === 'Developing independence'
      ? 'cb-badge-blue'
      : st === 'Guided performance'
      ? 'cb-badge-amber'
      : 'cb-badge-navy';

  const matchingEvidenceCount = state.evidence.filter((e) =>
    e.tags.some((t) => selectedRole.supportingEvidenceTags.includes(t))
  ).length;

  const filteredSources =
    sourceFilter === 'All'
      ? KNOWLEDGE_SOURCES
      : KNOWLEDGE_SOURCES.filter((s) => s.category === sourceFilter);

  return (
    <div className="cb-stack">
      <div className="cb-page-header">
        <div>
          <h1 className="cb-page-title">
            <Award size={22} color="#1d4ed8" /> Competency Verification, Career Map &amp; Sources
          </h1>
          <p className="cb-page-subtitle">
            Evidence-based competency model (never granted merely for reading text), realistic career alignment, and transparent content provenance.
          </p>
        </div>
      </div>

      {/* SECTION A: COMPETENCY RADAR & BAR CHART (#8 Visualization) */}
      <div className="cb-split-main">
        <div className="cb-card cb-stack">
          <div className="cb-between">
            <h2 className="cb-card-title" style={{ margin: 0 }}>
              9-Dimension Competency Profile (Click Any Bar or Radar Node)
            </h2>
            <span className="cb-badge cb-badge-blue">
              {metrics.verifiedCompetenciesCount}/9 Developing or Verified
            </span>
          </div>

          <div className="cb-grid-2" style={{ alignItems: 'center' }}>
            {/* SVG Radar */}
            <div className="cb-svg-canvas" style={{ padding: 6 }}>
              <svg viewBox="0 0 380 330" width="100%" height="310" role="img" aria-label="Competency radar chart">
                {[25, 50, 75, 100].map((ring) => (
                  <circle
                    key={ring}
                    cx={cx}
                    cy={cy}
                    r={(maxR * ring) / 100}
                    fill="none"
                    stroke="#dbe4f0"
                    strokeWidth="1"
                  />
                ))}
                {metrics.competencies.map((c, idx) => {
                  const outer = pointFor(idx, 100);
                  const lblPt = pointFor(idx, 124);
                  const valPt = pointFor(idx, c.score);
                  return (
                    <g key={c.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedCompId(c.id)}>
                      <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="#cbd5e1" strokeWidth="1" />
                      <circle
                        cx={valPt.x}
                        cy={valPt.y}
                        r={selectedCompId === c.id ? 6 : 4}
                        fill={selectedCompId === c.id ? '#dc2626' : '#1d4ed8'}
                      />
                      <text
                        x={lblPt.x}
                        y={lblPt.y}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight={selectedCompId === c.id ? '800' : '600'}
                        fill={selectedCompId === c.id ? '#dc2626' : '#1e3a5f'}
                      >
                        {c.name.split(' ')[0]}
                      </text>
                    </g>
                  );
                })}
                <polygon
                  points={polygonPoints}
                  fill="rgba(37, 99, 235, 0.22)"
                  stroke="#1d4ed8"
                  strokeWidth="2"
                />
              </svg>
            </div>

            {/* Interactive Bar List */}
            <div className="cb-stack-sm">
              {metrics.competencies.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCompId(c.id)}
                  style={{
                    textAlign: 'left',
                    padding: '7px 10px',
                    borderRadius: 7,
                    border: `1px solid ${selectedCompId === c.id ? '#2563eb' : 'var(--border-light)'}`,
                    background: selectedCompId === c.id ? '#eff6ff' : '#fff',
                    cursor: 'pointer',
                  }}
                >
                  <div className="cb-between" style={{ fontSize: 12 }}>
                    <strong>{c.name}</strong>
                    <span className={`cb-badge ${statusBadgeClass(c.status)}`}>{c.status}</span>
                  </div>
                  <div className="cb-progress-track" style={{ marginTop: 5 }}>
                    <div
                      className={`cb-progress-fill ${c.score >= 75 ? 'green' : c.score >= 35 ? '' : 'amber'}`}
                      style={{ width: `${c.score}%` }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Selected Competency Evidence & Next Task */}
        <div className="cb-card cb-stack">
          <div className="cb-between">
            <span className="cb-badge cb-badge-blue">SELECTED COMPETENCY</span>
            <span className={`cb-badge ${statusBadgeClass(selectedComp.status)}`}>
              {selectedComp.status} ({selectedComp.score}%)
            </span>
          </div>
          <h3 style={{ margin: 0, fontSize: 18 }}>{selectedComp.name}</h3>
          <div>
            <div className="cb-label">Supporting Real Evidence</div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13 }}>
              {selectedComp.supportingEvidence.map((e) => <li key={e}>{e}</li>)}
            </ul>
          </div>
          <div>
            <div className="cb-label">Areas Requiring Improvement</div>
            {selectedComp.gaps.length === 0 ? (
              <div className="cb-card-green" style={{ fontSize: 12.5 }}>
                Strong evidence recorded! Continue practicing in independent scenarios to maintain mastery.
              </div>
            ) : (
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#b45309' }}>
                {selectedComp.gaps.map((g) => <li key={g}>{g}</li>)}
              </ul>
            )}
          </div>
          <button
            type="button"
            className="cb-btn cb-btn-primary"
            onClick={() =>
              navigate(selectedComp.recommendedNext.route, {
                labId: selectedComp.recommendedNext.targetId,
              })
            }
          >
            Recommended Next: {selectedComp.recommendedNext.label} <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* SECTION B: INTERACTIVE CAREER SKILL MAP (#11 Visualization) */}
      <div className="cb-card cb-stack">
        <div className="cb-between">
          <div>
            <h2 className="cb-card-title" style={{ margin: 0 }}>
              <Briefcase size={16} color="#1d4ed8" /> Interactive Cybersecurity Career Skill Map
            </h2>
            <div className="cb-muted">
              Honest role mapping: Module 02 builds essential reconnaissance skills, NOT a standalone employment guarantee.
            </div>
          </div>
          <span className="cb-badge cb-badge-amber">Evidence-Based Readiness</span>
        </div>

        <div className="cb-row">
          {CAREER_ROLES.map((role) => (
            <button
              key={role.id}
              type="button"
              className={`cb-btn cb-btn-sm ${selectedRoleId === role.id ? 'cb-btn-primary' : ''}`}
              onClick={() => setSelectedRoleId(role.id)}
            >
              {role.title}
            </button>
          ))}
        </div>

        <div className="cb-grid-2">
          <div className="cb-card-blue cb-stack-sm">
            <div className="cb-between">
              <strong style={{ fontSize: 16 }}>{selectedRole.title}</strong>
              <span className="cb-badge cb-badge-navy">{selectedRole.tier}</span>
            </div>
            <div><strong>How Module 02 Contributes:</strong> {selectedRole.module02Contribution}</div>
            <div>
              <strong>Your Relevant Portfolio Evidence Logged:</strong>{' '}
              <span className="cb-badge cb-badge-green">{matchingEvidenceCount} matching artifacts</span>
            </div>
            <div className="cb-card-amber" style={{ padding: '8px 10px', fontSize: 12.5 }}>
              <ShieldAlert size={13} style={{ display: 'inline', marginRight: 5 }} />
              {selectedRole.readinessNote}
            </div>
          </div>

          <div className="cb-card cb-stack-sm">
            <div className="cb-label">Additional Required Skills Beyond Module 02 (Gaps to Close)</div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13 }}>
              {selectedRole.additionalSkillsRequired.map((sk) => <li key={sk}>{sk}</li>)}
            </ul>
            <div className="cb-label" style={{ marginTop: 6 }}>Suggested Next CEH v13 Modules</div>
            <div className="cb-row">
              {selectedRole.suggestedNextModules.map((m) => (
                <span key={m} className="cb-badge cb-badge-blue">{m}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="cb-card" style={{ background: '#f8fbff' }}>
          <div className="cb-label">Role Interview Questions</div>
          <div className="cb-stack-sm">
            {selectedRole.interviewQuestions.map((iq, i) => (
              <div key={i} style={{ fontSize: 13 }}>
                <strong>Q: {iq.q}</strong>
                <div className="cb-muted">Strong Answer Approach: {iq.tip}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION C: PUBLIC KNOWLEDGE & SOURCE REFERENCE PANEL (Section 18) */}
      <div className="cb-card cb-stack">
        <div className="cb-between">
          <h2 className="cb-card-title" style={{ margin: 0 }}>
            <BookMarked size={16} color="#1d4ed8" /> Knowledge Provenance &amp; Source Reference Panel
          </h2>
          <div className="cb-row">
            {['All', 'Official Course Content', 'CyberBodha Supplementary Learning', 'External Research'].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`cb-btn cb-btn-sm ${sourceFilter === cat ? 'cb-btn-primary' : ''}`}
                onClick={() => setSourceFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="cb-table-wrap">
          <table className="cb-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Source / Location</th>
                <th>Retrieval Date</th>
                <th>Validation Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredSources.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{s.title}</strong>
                    <div className="cb-muted" style={{ fontSize: 11.5 }}>{s.notes}</div>
                  </td>
                  <td>
                    <span
                      className={`cb-badge ${
                        s.category === 'Official Course Content'
                          ? 'cb-badge-official'
                          : s.category === 'CyberBodha Supplementary Learning'
                          ? 'cb-badge-supp'
                          : 'cb-badge-navy'
                      }`}
                    >
                      {s.category}
                    </span>
                  </td>
                  <td style={{ fontSize: 12 }}>
                    {s.source}
                    <div className="cb-mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.url}</div>
                  </td>
                  <td className="cb-mono">{s.retrievalDate}</td>
                  <td>
                    <span
                      className={`cb-badge ${
                        s.validationStatus === 'Verified Local Bundle'
                          ? 'cb-badge-green'
                          : s.validationStatus === 'Pending Import'
                          ? 'cb-badge-amber'
                          : 'cb-badge-navy'
                      }`}
                    >
                      {s.validationStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
