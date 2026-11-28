import React, { useMemo, useState } from 'react';
import {
  Download,
  Edit3,
  Eye,
  FileSpreadsheet,
  PlusCircle,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ConfidenceLevel, ReportFinding } from '../types/app';
import { downloadTextFile } from '../utils/exportHelpers';

export const PortfolioReportView: React.FC = () => {
  const {
    state,
    metrics,
    updateStudentIdentity,
    addEvidence,
    deleteEvidence,
    updateReportDraft,
    addReportFinding,
    updateReportFinding,
    deleteReportFinding,
    exportAllDataJson,
    importAllDataJson,
    resetAllData,
  } = useApp();

  const [tab, setTab] = useState<'portfolio' | 'report' | 'preview' | 'data'>('portfolio');
  const [tagFilter, setTagFilter] = useState('All');

  // Manual Evidence Entry
  const [mSource, setMSource] = useState('');
  const [mFinding, setMFinding] = useState('');
  const [mInterp, setMInterp] = useState('');
  const [mConf, setMConf] = useState<ConfidenceLevel>('Medium');
  const [mLim, setMLim] = useState('');

  // Report Finding Editor
  const [editingFindingId, setEditingFindingId] = useState<string | null>(null);
  const [fCat, setFCat] = useState<ReportFinding['category']>('Domain & DNS');
  const [fTitle, setFTitle] = useState('');
  const [fObs, setFObs] = useState('');
  const [fEvIds, setFEvIds] = useState<string[]>([]);
  const [fConf, setFConf] = useState<ConfidenceLevel>('High');
  const [fLim, setFLim] = useState('');
  const [fRec, setFRec] = useState('');

  // Data Import / Reset
  const [importText, setImportText] = useState('');
  const [dataMsg, setDataMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const allTags = useMemo(() => {
    const s = new Set<string>(['All']);
    state.evidence.forEach((e) => e.tags.forEach((t) => s.add(t)));
    return Array.from(s);
  }, [state.evidence]);

  const filteredEvidence = useMemo(
    () =>
      tagFilter === 'All'
        ? state.evidence
        : state.evidence.filter((e) => e.tags.includes(tagFilter)),
    [state.evidence, tagFilter]
  );

  const handleAddManualEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mFinding.trim()) return;
    addEvidence({
      source: mSource.trim() || 'Manual Analyst Entry',
      simulatedTimestamp: new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC',
      finding: mFinding.trim(),
      interpretation: mInterp.trim() || 'Analyst observation.',
      confidence: mConf,
      relevance: 'Medium',
      limitations: mLim.trim() || 'Manual classroom entry.',
      tags: ['manual-note'],
      skillLinks: ['Evidence accuracy'],
    });
    setMSource('');
    setMFinding('');
    setMInterp('');
    setMLim('');
  };

  const handleSaveFinding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fTitle.trim() || !fObs.trim()) return;
    const payload = {
      category: fCat,
      title: fTitle.trim(),
      observation: fObs.trim(),
      evidenceIds: fEvIds,
      confidence: fConf,
      limitation: fLim.trim() || 'Passive external observation only.',
      recommendation: fRec.trim() || 'Verify asset ownership and apply least-exposure hardening.',
    };
    if (editingFindingId) {
      updateReportFinding(editingFindingId, payload);
      setEditingFindingId(null);
    } else {
      addReportFinding(payload);
    }
    setFTitle('');
    setFObs('');
    setFEvIds([]);
    setFLim('');
    setFRec('');
  };

  const startEditFinding = (f: ReportFinding) => {
    setEditingFindingId(f.id);
    setFCat(f.category);
    setFTitle(f.title);
    setFObs(f.observation);
    setFEvIds(f.evidenceIds);
    setFConf(f.confidence);
    setFLim(f.limitation);
    setFRec(f.recommendation);
  };

  const buildPrintableReportHtml = () => {
    const r = state.reportDraft;
    const esc = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>');
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(r.title)}</title>
<style>
body{font-family:Segoe UI,Arial,sans-serif;max-width:900px;margin:32px auto;color:#0f1f38;line-height:1.55;padding:0 20px}
h1{color:#0f2544;border-bottom:3px solid #1d4ed8;padding-bottom:8px}
h2{color:#17365d;margin-top:24px;border-bottom:1px solid #dbe4f0;padding-bottom:4px;font-size:17px}
.meta{background:#eff6ff;padding:12px 16px;border-radius:8px;border:1px solid #bfdbfe;margin-bottom:20px;font-size:13px}
.finding{border:1px solid #cbd5e1;border-left:4px solid #1d4ed8;padding:12px 14px;border-radius:6px;margin-bottom:12px}
table{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:10px}
th,td{border:1px solid #dbe4f0;padding:8px;text-align:left}
th{background:#f0f6ff}
</style></head><body>
<h1>${esc(r.title)}</h1>
<div class="meta">
  <strong>CyberBodha CEH v13 AI — Module 02 Reconnaissance Report</strong><br/>
  <strong>Analyst:</strong> ${esc(r.analystName || state.studentIdentity.displayName || state.studentIdentity.studentId)} |
  <strong>Target:</strong> ${esc(r.organizationTarget)} |
  <strong>Date:</strong> ${esc(r.reportDate)} |
  <strong>Evidence Linked:</strong> ${state.evidence.length} records
</div>
<h2>1. Executive Summary</h2><p>${esc(r.executiveSummary || 'Not yet populated.')}</p>
<h2>2. Scope and Authorization</h2><p>${esc(r.scopeAndAuthorization)}</p>
<h2>3. Methodology</h2><p>${esc(r.methodology)}</p>
<h2>4. Information Sources</h2><p>${esc(r.informationSources || 'Simulated Atlas Meridian OSINT, WHOIS/RDAP, DNS, Route & Email Headers.')}</p>
<h2>5. Domain and DNS Findings</h2><p>${esc(r.domainDnsSummary || 'See structured findings below.')}</p>
<h2>6. Network Observations</h2><p>${esc(r.networkSummary || 'See structured findings below.')}</p>
<h2>7. Email Infrastructure Observations</h2><p>${esc(r.emailSummary || 'See structured findings below.')}</p>
<h2>8. Public Information Findings</h2><p>${esc(r.publicInfoSummary || 'See structured findings below.')}</p>
<h2>9. Correlated Findings</h2><p>${esc(r.correlatedSummary || 'See structured findings below.')}</p>
<h2>10. Risk / Exposure Observations &amp; Confidence Levels</h2>
${
  r.findings.length === 0
    ? '<p>No structured findings added yet.</p>'
    : r.findings
        .map(
          (f) => `<div class="finding"><strong>[${esc(f.id)}] ${esc(f.title)}</strong> (${esc(f.category)} • Confidence: ${esc(f.confidence)})<br/>
          <p>${esc(f.observation)}</p>
          <small><strong>Evidence IDs:</strong> ${esc(f.evidenceIds.join(', ') || 'None linked')} | <strong>Limitation:</strong> ${esc(f.limitation)}<br/>
          <strong>Recommendation:</strong> ${esc(f.recommendation)}</small></div>`
        )
        .join('')
}
<h2>11. Evidence References</h2>
<table><thead><tr><th>ID</th><th>Source</th><th>Finding</th><th>Confidence</th><th>Limitations</th></tr></thead><tbody>
${state.evidence
  .map(
    (e) => `<tr><td>${esc(e.id)}</td><td>${esc(e.source)}</td><td>${esc(e.finding)}</td><td>${esc(e.confidence)}</td><td>${esc(e.limitations)}</td></tr>`
  )
  .join('')}
</tbody></table>
<h2>12. Limitations</h2><p>${esc(r.limitations || 'Not yet populated.')}</p>
<h2>13. Recommendations</h2><p>${esc(r.recommendations || 'Not yet populated.')}</p>
<h2>14. Conclusion</h2><p>${esc(r.conclusion || 'Not yet populated.')}</p>
</body></html>`;
  };

  const exportPortfolioSummaryJson = () => {
    const summary = {
      exportedAt: new Date().toISOString(),
      studentIdentity: state.studentIdentity,
      module: 'CEH v13 AI — Module 02: Footprinting & Reconnaissance',
      overallCompletionPct: metrics.overallCompletionPct,
      labsCompleted: metrics.labsCompletedCount,
      ticketStatus: state.ticket.status,
      assessmentScores: {
        knowledgePct: metrics.knowledgeScorePct,
        practicalPct: metrics.practicalScorePct,
        evidencePct: metrics.evidenceScorePct,
        troubleshootingPct: metrics.troubleshootingScorePct,
        independencePct: metrics.independenceScorePct,
        hintDependency: metrics.hintDependencyLabel,
      },
      competencies: metrics.competencies,
      evidenceRecords: state.evidence,
      troubleshootingRecords: state.troubleshooting,
      reportDraft: state.reportDraft,
    };
    downloadTextFile(
      `cyberbodha-m02-portfolio-${state.studentIdentity.studentId}.json`,
      JSON.stringify(summary, null, 2),
      'application/json'
    );
  };

  const r = state.reportDraft;

  return (
    <div className="cb-stack">
      <div className="cb-page-header">
        <div>
          <h1 className="cb-page-title">
            <FileSpreadsheet size={22} color="#1d4ed8" /> Evidence Portfolio &amp; Report Builder
            <span className="cb-badge cb-badge-blue">{state.evidence.length} Evidence Records</span>
            <span className="cb-badge cb-badge-green">Report {metrics.reportCompletionPct}%</span>
          </h1>
          <p className="cb-page-subtitle">
            Curate real lab and workspace evidence, assemble your 15-section professional reconnaissance report, preview print-ready output, and export/import local student data.
          </p>
        </div>

        <div className="cb-row">
          <button type="button" className="cb-btn cb-btn-sm" onClick={exportPortfolioSummaryJson}>
            <Download size={14} /> Export Portfolio JSON
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-blue cb-btn-sm"
            onClick={() =>
              downloadTextFile(
                `cyberbodha-m02-report-${state.studentIdentity.studentId}.html`,
                buildPrintableReportHtml(),
                'text/html;charset=utf-8'
              )
            }
          >
            <Download size={14} /> Export Printable HTML Report
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="cb-tabs">
        <button type="button" className={`cb-tab ${tab === 'portfolio' ? 'active' : ''}`} onClick={() => setTab('portfolio')}>
          1. Evidence Correlation Board ({state.evidence.length})
        </button>
        <button type="button" className={`cb-tab ${tab === 'report' ? 'active' : ''}`} onClick={() => setTab('report')}>
          2. Report Builder (15 Sections + Findings)
        </button>
        <button type="button" className={`cb-tab ${tab === 'preview' ? 'active' : ''}`} onClick={() => setTab('preview')}>
          <Eye size={13} /> 3. Clean Report Preview &amp; Print
        </button>
        <button type="button" className={`cb-tab ${tab === 'data' ? 'active' : ''}`} onClick={() => setTab('data')}>
          4. Student Identity, Backup &amp; Reset
        </button>
      </div>

      {/* TAB 1: EVIDENCE PORTFOLIO */}
      {tab === 'portfolio' && (
        <div className="cb-split-main">
          <div className="cb-stack">
            <div className="cb-card cb-between">
              <div className="cb-row">
                <span className="cb-label" style={{ margin: 0 }}>Filter Evidence by Tag:</span>
                {allTags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`cb-btn cb-btn-sm ${tagFilter === t ? 'cb-btn-primary' : ''}`}
                    onClick={() => setTagFilter(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <span className="cb-muted">{filteredEvidence.length} showing</span>
            </div>

            {filteredEvidence.length === 0 ? (
              <div className="cb-card-blue">
                No evidence records captured yet. Complete tasks in <strong>Guided Labs</strong> or the <strong>Recon Workspace</strong> to capture real evidence—or add a manual classroom observation on the right.
              </div>
            ) : (
              <div className="cb-stack-sm">
                {filteredEvidence.map((ev) => (
                  <div key={ev.id} className="cb-card cb-stack-sm">
                    <div className="cb-between">
                      <div className="cb-row">
                        <span className="cb-badge cb-badge-blue">{ev.id}</span>
                        <span className="cb-badge cb-badge-navy">{ev.source}</span>
                        <span className={`cb-badge ${ev.confidence === 'High' ? 'cb-badge-green' : ev.confidence === 'Medium' ? 'cb-badge-amber' : 'cb-badge-red'}`}>
                          Confidence: {ev.confidence}
                        </span>
                        <span className="cb-badge cb-badge-navy">Relevance: {ev.relevance}</span>
                      </div>
                      <button
                        type="button"
                        className="cb-btn cb-btn-danger cb-btn-sm"
                        aria-label={`Delete ${ev.id}`}
                        onClick={() => deleteEvidence(ev.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <div style={{ fontWeight: 700 }}>{ev.finding}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      <strong>Interpretation:</strong> {ev.interpretation}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--amber-700)' }}>
                      <strong>Limitations:</strong> {ev.limitations}
                    </div>
                    <div className="cb-between">
                      <div className="cb-row">
                        {ev.tags.map((tg) => (
                          <span key={tg} className="cb-badge cb-badge-supp">#{tg}</span>
                        ))}
                      </div>
                      <span className="cb-muted">{ev.simulatedTimestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Manual Evidence Capture Form */}
          <form className="cb-card cb-stack-sm" onSubmit={handleAddManualEvidence}>
            <h3 className="cb-card-title" style={{ margin: 0 }}>
              <PlusCircle size={15} color="#1d4ed8" /> Record Manual Classroom Evidence
            </h3>
            <div>
              <label className="cb-label">Source / Tool</label>
              <input className="cb-input" value={mSource} onChange={(e) => setMSource(e.target.value)} placeholder="e.g. Classroom DNS Check" />
            </div>
            <div>
              <label className="cb-label">Observed Finding *</label>
              <textarea className="cb-textarea" rows={2} value={mFinding} onChange={(e) => setMFinding(e.target.value)} placeholder="Exact verified observation..." required />
            </div>
            <div>
              <label className="cb-label">Analyst Interpretation</label>
              <textarea className="cb-textarea" rows={2} value={mInterp} onChange={(e) => setMInterp(e.target.value)} />
            </div>
            <div>
              <label className="cb-label">Confidence</label>
              <select className="cb-select" value={mConf} onChange={(e) => setMConf(e.target.value as ConfidenceLevel)}>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label className="cb-label">Limitations / Caveats</label>
              <input className="cb-input" value={mLim} onChange={(e) => setMLim(e.target.value)} placeholder="State redactions, cache age, or scope limits..." />
            </div>
            <button type="submit" className="cb-btn cb-btn-primary">
              Add Evidence Record
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: REPORT BUILDER */}
      {tab === 'report' && (
        <div className="cb-stack">
          <div className="cb-card cb-stack">
            <h2 className="cb-card-title" style={{ margin: 0 }}>
              Reconnaissance Report Sections (Auto-Saved)
            </h2>
            <div className="cb-grid-3">
              <div>
                <label className="cb-label">Report Title</label>
                <input className="cb-input" value={r.title} onChange={(e) => updateReportDraft({ title: e.target.value })} />
              </div>
              <div>
                <label className="cb-label">Analyst Name / ID</label>
                <input className="cb-input" value={r.analystName} onChange={(e) => updateReportDraft({ analystName: e.target.value })} placeholder={state.studentIdentity.displayName || state.studentIdentity.studentId} />
              </div>
              <div>
                <label className="cb-label">Target Organization</label>
                <input className="cb-input" value={r.organizationTarget} onChange={(e) => updateReportDraft({ organizationTarget: e.target.value })} />
              </div>
            </div>

            <div className="cb-grid-2">
              {(
                [
                  ['executiveSummary', '1. Executive Summary'],
                  ['scopeAndAuthorization', '2. Scope and Authorization'],
                  ['methodology', '3. Methodology'],
                  ['informationSources', '4. Information Sources'],
                  ['domainDnsSummary', '5. Domain and DNS Findings'],
                  ['networkSummary', '6. Network Observations'],
                  ['emailSummary', '7. Email Infrastructure Observations'],
                  ['publicInfoSummary', '8. Public Information Findings'],
                  ['correlatedSummary', '9. Correlated Findings'],
                  ['riskExposureSummary', '10. Risk / Exposure Observations'],
                  ['limitations', '13. Limitations (Mandatory Transparency)'],
                  ['recommendations', '14. Recommendations'],
                  ['conclusion', '15. Conclusion'],
                ] as [keyof typeof r, string][]
              ).map(([field, label]) => (
                <div key={field}>
                  <label className="cb-label">{label}</label>
                  <textarea
                    className="cb-textarea"
                    rows={3}
                    value={String(r[field] || '')}
                    onChange={(e) => updateReportDraft({ [field]: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Structured Findings (Sections 11 & 12: Evidence References + Confidence) */}
          <div className="cb-split-main">
            <div className="cb-card cb-stack-sm">
              <h3 className="cb-card-title" style={{ margin: 0 }}>
                Structured Report Findings ({r.findings.length})
              </h3>
              {r.findings.length === 0 ? (
                <div className="cb-muted">Add at least 2 structured findings on the right and attach Evidence IDs.</div>
              ) : (
                r.findings.map((f) => (
                  <div key={f.id} style={{ border: '1px solid var(--border-light)', borderRadius: 8, padding: 12 }}>
                    <div className="cb-between">
                      <div className="cb-row">
                        <span className="cb-badge cb-badge-blue">{f.id}</span>
                        <span className="cb-badge cb-badge-navy">{f.category}</span>
                        <span className="cb-badge cb-badge-green">Confidence: {f.confidence}</span>
                      </div>
                      <div className="cb-row">
                        <button type="button" className="cb-btn cb-btn-sm" onClick={() => startEditFinding(f)}>
                          <Edit3 size={12} /> Edit
                        </button>
                        <button type="button" className="cb-btn cb-btn-danger cb-btn-sm" onClick={() => deleteReportFinding(f.id)}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, marginTop: 6 }}>{f.title}</div>
                    <div style={{ fontSize: 13, marginTop: 3 }}>{f.observation}</div>
                    <div className="cb-muted" style={{ marginTop: 4 }}>
                      <strong>Evidence IDs:</strong> {f.evidenceIds.join(', ') || 'None attached'} •{' '}
                      <strong>Limitation:</strong> {f.limitation}
                    </div>
                    <div style={{ fontSize: 12.5, marginTop: 4, color: '#047857' }}>
                      <strong>Recommendation:</strong> {f.recommendation}
                    </div>
                  </div>
                ))
              )}
            </div>

            <form className="cb-card cb-stack-sm" onSubmit={handleSaveFinding}>
              <h3 className="cb-card-title" style={{ margin: 0 }}>
                {editingFindingId ? `Edit Finding ${editingFindingId}` : 'Add Structured Finding'}
              </h3>
              <div className="cb-grid-2">
                <div>
                  <label className="cb-label">Category</label>
                  <select className="cb-select" value={fCat} onChange={(e) => setFCat(e.target.value as ReportFinding['category'])}>
                    <option value="Domain & DNS">Domain &amp; DNS</option>
                    <option value="Network">Network</option>
                    <option value="Email Infrastructure">Email Infrastructure</option>
                    <option value="Public / OSINT">Public / OSINT</option>
                    <option value="Correlated Exposure">Correlated Exposure</option>
                  </select>
                </div>
                <div>
                  <label className="cb-label">Confidence Level</label>
                  <select className="cb-select" value={fConf} onChange={(e) => setFConf(e.target.value as ConfidenceLevel)}>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="cb-label">Finding Title *</label>
                <input className="cb-input" value={fTitle} onChange={(e) => setFTitle(e.target.value)} placeholder="e.g., DMARC Subdomain Policy Unenforced (sp=none)" required />
              </div>
              <div>
                <label className="cb-label">Observation *</label>
                <textarea className="cb-textarea" rows={2} value={fObs} onChange={(e) => setFObs(e.target.value)} required />
              </div>
              <div>
                <label className="cb-label">Attach Evidence IDs</label>
                <div className="cb-row">
                  {state.evidence.length === 0 ? (
                    <span className="cb-muted">Capture evidence first to link IDs</span>
                  ) : (
                    state.evidence.map((ev) => (
                      <label key={ev.id} className="cb-btn cb-btn-sm">
                        <input
                          type="checkbox"
                          checked={fEvIds.includes(ev.id)}
                          onChange={(e) =>
                            setFEvIds((prev) =>
                              e.target.checked ? [...prev, ev.id] : prev.filter((x) => x !== ev.id)
                            )
                          }
                        />
                        {ev.id}
                      </label>
                    ))
                  )}
                </div>
              </div>
              <div>
                <label className="cb-label">Limitation</label>
                <input className="cb-input" value={fLim} onChange={(e) => setFLim(e.target.value)} />
              </div>
              <div>
                <label className="cb-label">Recommendation</label>
                <input className="cb-input" value={fRec} onChange={(e) => setFRec(e.target.value)} />
              </div>
              <button type="submit" className="cb-btn cb-btn-primary">
                {editingFindingId ? 'Update Finding' : 'Add Finding to Report'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: CLEAN PRINTABLE PREVIEW */}
      {tab === 'preview' && (
        <div className="cb-card cb-stack" style={{ maxWidth: 940 }}>
          <div className="cb-between no-print">
            <span className="cb-badge cb-badge-blue">Print / PDF Ready Preview</span>
            <button type="button" className="cb-btn cb-btn-primary cb-btn-sm" onClick={() => window.print()}>
              <Printer size={14} /> Print / Save as PDF
            </button>
          </div>
          <h2 style={{ margin: 0, fontSize: 22, borderBottom: '2px solid #1d4ed8', paddingBottom: 8 }}>{r.title}</h2>
          <div className="cb-card-blue" style={{ fontSize: 13 }}>
            <strong>Analyst:</strong> {r.analystName || state.studentIdentity.displayName || state.studentIdentity.studentId} •{' '}
            <strong>Target:</strong> {r.organizationTarget} • <strong>Date:</strong> {r.reportDate}
          </div>
          <div><strong>1. Executive Summary:</strong> <p>{r.executiveSummary || '—'}</p></div>
          <div><strong>2. Scope &amp; Authorization:</strong> <p>{r.scopeAndAuthorization}</p></div>
          <div><strong>3. Methodology:</strong> <p>{r.methodology}</p></div>
          <div><strong>4. Information Sources:</strong> <p>{r.informationSources || 'Simulated Atlas Meridian lab & workspace records.'}</p></div>
          <div><strong>5–9. Technical &amp; Correlated Summaries:</strong>
            <ul>
              <li><strong>Domain &amp; DNS:</strong> {r.domainDnsSummary || '—'}</li>
              <li><strong>Network:</strong> {r.networkSummary || '—'}</li>
              <li><strong>Email:</strong> {r.emailSummary || '—'}</li>
              <li><strong>Public Intel:</strong> {r.publicInfoSummary || '—'}</li>
              <li><strong>Correlated Synthesis:</strong> {r.correlatedSummary || '—'}</li>
            </ul>
          </div>
          <div>
            <strong>10–12. Structured Exposure Findings ({r.findings.length}):</strong>
            {r.findings.map((f) => (
              <div key={f.id} style={{ borderLeft: '3px solid #1d4ed8', paddingLeft: 12, marginTop: 8 }}>
                <strong>[{f.id}] {f.title}</strong> ({f.category} • Confidence: {f.confidence})
                <div>{f.observation}</div>
                <div className="cb-muted">Evidence: {f.evidenceIds.join(', ') || 'None'} | Rec: {f.recommendation}</div>
              </div>
            ))}
          </div>
          <div><strong>13. Limitations:</strong> <p>{r.limitations || '—'}</p></div>
          <div><strong>14. Recommendations:</strong> <p>{r.recommendations || '—'}</p></div>
          <div><strong>15. Conclusion:</strong> <p>{r.conclusion || '—'}</p></div>
        </div>
      )}

      {/* TAB 4: STUDENT IDENTITY, PERSISTENCE EXPORT/IMPORT & RESET */}
      {tab === 'data' && (
        <div className="cb-grid-2">
          <div className="cb-card cb-stack-sm">
            <h3 className="cb-card-title" style={{ margin: 0 }}>Student Profile (Stored Locally in Browser)</h3>
            <div>
              <label className="cb-label">Display Name (Optional — or remain anonymous)</label>
              <input
                className="cb-input"
                value={state.studentIdentity.displayName}
                onChange={(e) => updateStudentIdentity({ displayName: e.target.value })}
                placeholder="Enter name or leave blank for anonymous ID"
              />
            </div>
            <div>
              <label className="cb-label">Student / Anonymous ID</label>
              <input
                className="cb-input cb-mono"
                value={state.studentIdentity.studentId}
                onChange={(e) => updateStudentIdentity({ studentId: e.target.value })}
              />
            </div>
            <div>
              <label className="cb-label">Classroom Cohort</label>
              <input
                className="cb-input"
                value={state.studentIdentity.cohort}
                onChange={(e) => updateStudentIdentity({ cohort: e.target.value })}
              />
            </div>
            <div className="cb-card-amber" style={{ fontSize: 12 }}>
              <strong>Local Browser Storage Limitations:</strong> Progress is stored privately inside this browser&apos;s IndexedDB (with localStorage fallback). Clearing browser site data or switching lab computers removes local state unless you export a JSON backup below.
            </div>
          </div>

          <div className="cb-card cb-stack-sm">
            <h3 className="cb-card-title" style={{ margin: 0 }}>Backup, Transfer &amp; Reset</h3>
            <button
              type="button"
              className="cb-btn cb-btn-primary"
              onClick={() =>
                downloadTextFile(
                  `cyberbodha-student-backup-${state.studentIdentity.studentId}.json`,
                  exportAllDataJson(),
                  'application/json'
                )
              }
            >
              <Download size={14} /> Export All Student Data (JSON Backup)
            </button>

            <label className="cb-label" style={{ marginTop: 8 }}>Import Student Data JSON</label>
            <textarea
              className="cb-textarea cb-mono"
              rows={4}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='Paste previously exported JSON backup here...'
            />
            <button
              type="button"
              className="cb-btn"
              onClick={() => {
                const res = importAllDataJson(importText);
                setDataMsg(res.ok ? 'Student data restored successfully!' : `Import failed: ${res.error}`);
                if (res.ok) setImportText('');
              }}
            >
              <Upload size={14} /> Restore From JSON
            </button>
            {dataMsg && <div className="cb-card-blue" style={{ fontSize: 12.5 }}>{dataMsg}</div>}

            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 10, marginTop: 6 }}>
              {!confirmReset ? (
                <button type="button" className="cb-btn cb-btn-danger" onClick={() => setConfirmReset(true)}>
                  <RotateCcw size={14} /> Reset All Local Student Data
                </button>
              ) : (
                <div className="cb-card-alert cb-stack-sm">
                  <strong>Confirm permanent local reset?</strong> This clears progress, evidence, reports, and feedback in this browser.
                  <div className="cb-row">
                    <button
                      type="button"
                      className="cb-btn cb-btn-danger cb-btn-sm"
                      onClick={async () => {
                        await resetAllData();
                        setConfirmReset(false);
                        setDataMsg('All local progress has been reset cleanly.');
                      }}
                    >
                      Yes, Reset Everything
                    </button>
                    <button type="button" className="cb-btn cb-btn-sm" onClick={() => setConfirmReset(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
