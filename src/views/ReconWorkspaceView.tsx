import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Play,
  PlusCircle,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CB_RECON_01_TICKET,
  RECON_TOOLS,
  ReconToolResult,
  runSimulatedReconTool,
} from '../data/reconSimulation';
import { ConfidenceLevel } from '../types/app';

export const ReconWorkspaceView: React.FC = () => {
  const { state, recordWorkspaceQuery, addEvidence, updateTicket, navigate } = useApp();
  const [subTab, setSubTab] = useState<'tools' | 'ticket'>('tools');
  const [selectedTool, setSelectedTool] = useState<string>('domain');
  const [queryInput, setQueryInput] = useState<string>('atlasmeridian.example');
  const [lastResult, setLastResult] = useState<ReconToolResult | null>(null);

  // Evidence capture customization fields
  const [evFinding, setEvFinding] = useState('');
  const [evInterp, setEvInterp] = useState('');
  const [evConf, setEvConf] = useState<ConfidenceLevel>('High');
  const [evRel, setEvRel] = useState<'Critical' | 'High' | 'Medium' | 'Low'>('High');
  const [evLim, setEvLim] = useState('');
  const [captureNotice, setCaptureNotice] = useState<string | null>(null);

  const activeToolMeta = RECON_TOOLS.find((t) => t.id === selectedTool) || RECON_TOOLS[0];

  const executeTool = (toolId = selectedTool, q = queryInput) => {
    const cleanQ = q.trim() || activeToolMeta.placeholder;
    const res = runSimulatedReconTool(toolId, cleanQ);
    setLastResult(res);
    setEvFinding(res.suggestedFinding);
    setEvInterp(res.suggestedInterpretation);
    setEvConf(res.defaultConfidence);
    setEvRel(res.defaultRelevance);
    setEvLim(res.suggestedLimitations);
    recordWorkspaceQuery(res.tool, cleanQ);
  };

  const handleSaveEvidence = () => {
    if (!lastResult || !evFinding.trim()) return;
    const created = addEvidence({
      source: `Recon Workspace — ${lastResult.tool} (${lastResult.query})`,
      simulatedTimestamp: lastResult.simulatedTimestamp,
      finding: evFinding.trim(),
      interpretation: evInterp.trim() || 'Analyst observation recorded.',
      confidence: evConf,
      relevance: evRel,
      limitations: evLim.trim() || 'Simulated passive/scoped lookup; verify scope boundaries.',
      tags: lastResult.defaultTags,
      skillLinks: lastResult.skillLinks,
      rawOutput: lastResult.rawTerminal,
    });
    setCaptureNotice(`Saved ${created.id} to Evidence Portfolio!`);
    window.setTimeout(() => setCaptureNotice(null), 4500);
  };

  const toggleTicketTask = (taskId: string) => {
    updateTicket((prev) => {
      const nextTasks = prev.completedTasks.includes(taskId)
        ? prev.completedTasks.filter((t) => t !== taskId)
        : [...prev.completedTasks, taskId];
      return {
        ...prev,
        completedTasks: nextTasks,
        status: prev.status === 'Submitted' ? 'Submitted' : nextTasks.length > 0 ? 'In Progress' : 'Open',
      };
    });
  };

  const canSubmitTicket =
    state.ticket.scopeConfirmed &&
    state.ticket.completedTasks.length >= 10 &&
    state.evidence.length >= 4 &&
    state.ticket.managerBrief.trim().length >= 25;

  const submitTicket = () => {
    if (!canSubmitTicket) return;
    updateTicket((prev) => ({
      ...prev,
      status: 'Submitted',
      submittedAt: new Date().toISOString(),
    }));
  };

  return (
    <div className="cb-stack">
      <div className="cb-page-header">
        <div>
          <h1 className="cb-page-title">
            Analyst Recon Workspace &amp; Workplace Assignment
            <span className="cb-badge cb-badge-blue">{CB_RECON_01_TICKET.ticketId}</span>
            <span className={`cb-badge ${state.ticket.status === 'Submitted' ? 'cb-badge-green' : 'cb-badge-amber'}`}>
              Ticket: {state.ticket.status}
            </span>
          </h1>
          <p className="cb-page-subtitle">
            Operate 7 deterministic analyst reconnaissance tools within written scope boundaries, capture structured Evidence IDs, and complete your workplace ticket.
          </p>
        </div>

        <div className="cb-row">
          <button
            type="button"
            className={`cb-btn ${subTab === 'tools' ? 'cb-btn-primary' : ''}`}
            onClick={() => setSubTab('tools')}
          >
            <Terminal size={15} /> Simulated Analyst Tools (7)
          </button>
          <button
            type="button"
            className={`cb-btn ${subTab === 'ticket' ? 'cb-btn-primary' : ''}`}
            onClick={() => setSubTab('ticket')}
          >
            <Briefcase size={15} /> Workplace Ticket: CB-RECON-01 ({state.ticket.completedTasks.length}/14)
          </button>
        </div>
      </div>

      {/* Persistent Mission Scope Strip */}
      <div className="cb-grid-2">
        <div className="cb-card-green">
          <div className="cb-row" style={{ marginBottom: 4 }}>
            <ShieldCheck size={16} color="#047857" />
            <strong>Authorized Scope ({CB_RECON_01_TICKET.organization})</strong>
          </div>
          <div style={{ fontSize: 12.5 }}>
            <strong>Domains:</strong> <code className="cb-mono">atlasmeridian.example</code>,{' '}
            <code className="cb-mono">atlas-dev.example</code> (plus <code className="cb-mono">meridian-cloud.example</code> for Independent Challenge)
            <br />
            <strong>CIDR:</strong> <code className="cb-mono">198.51.100.0/24 (AS64512)</code> • Passive search, WHOIS/RDAP, DNS, email posture, and scoped route analysis.
          </div>
        </div>

        <div className="cb-card-alert">
          <div className="cb-row" style={{ marginBottom: 4 }}>
            <AlertTriangle size={16} color="#dc2626" />
            <strong>Prohibited Boundaries (Out of Scope)</strong>
          </div>
          <div style={{ fontSize: 12.5 }}>
            Do NOT actively probe third-party CDN/SaaS IPs (<code className="cb-mono">203.0.113.50 / edgecdn.example</code>), divested subsidiary <code className="cb-mono">NordData</code>, lookalike domains, or personal employee accounts. No exploitation or brute-forcing.
          </div>
        </div>
      </div>

      {captureNotice && (
        <div className="cb-card-green cb-between">
          <strong>{captureNotice}</strong>
          <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('portfolio')}>
            Open Evidence Portfolio <ArrowRight size={13} />
          </button>
        </div>
      )}

      {/* TAB 1: SIMULATED ANALYST TOOLS */}
      {subTab === 'tools' && (
        <div className="cb-split-main">
          <div className="cb-stack">
            <div className="cb-card cb-stack-sm">
              <div className="cb-label">Select Reconnaissance Tool Panel</div>
              <div className="cb-row">
                {RECON_TOOLS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`cb-btn cb-btn-sm ${selectedTool === t.id ? 'cb-btn-primary' : ''}`}
                    onClick={() => {
                      setSelectedTool(t.id);
                      setQueryInput(t.examples[0]);
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <form
                className="cb-row"
                style={{ marginTop: 8 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  executeTool();
                }}
              >
                <input
                  type="text"
                  className="cb-input cb-mono"
                  style={{ flex: 1 }}
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder={activeToolMeta.placeholder}
                />
                <button type="submit" className="cb-btn cb-btn-blue">
                  <Play size={14} /> Run {activeToolMeta.label}
                </button>
              </form>

              <div className="cb-row" style={{ fontSize: 12 }}>
                <span className="cb-muted">Try queries:</span>
                {activeToolMeta.examples.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    className="cb-btn cb-btn-sm"
                    onClick={() => {
                      setQueryInput(ex);
                      executeTool(selectedTool, ex);
                    }}
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>

            {/* Tool Output Console + Structured Table */}
            {lastResult ? (
              <div className="cb-card cb-stack">
                <div className="cb-between">
                  <div className="cb-row">
                    <span className="cb-badge cb-badge-blue">{lastResult.tool}</span>
                    <span
                      className={`cb-badge ${
                        lastResult.status === 'scope_warning'
                          ? 'cb-badge-red'
                          : lastResult.status === 'not_found'
                          ? 'cb-badge-amber'
                          : 'cb-badge-green'
                      }`}
                    >
                      {lastResult.status === 'scope_warning'
                        ? 'SCOPE BLOCKED'
                        : lastResult.status === 'not_found'
                        ? 'NXDOMAIN / NOT FOUND'
                        : 'RESULT READY'}
                    </span>
                  </div>
                  <span className="cb-muted">{lastResult.simulatedTimestamp}</span>
                </div>

                <div style={{ fontWeight: 700, fontSize: 14.5 }}>{lastResult.summary}</div>

                <div className="cb-terminal">
                  <div className="cb-terminal-bar">
                    <span>Analyst Console — {lastResult.tool}</span>
                    <span>Simulated Offline Telemetry</span>
                  </div>
                  <div className="cb-terminal-body">{lastResult.rawTerminal}</div>
                </div>

                {lastResult.structuredRows && lastResult.structuredRows.length > 0 && (
                  <div className="cb-table-wrap">
                    <table className="cb-table">
                      <thead>
                        <tr>
                          <th>Field / Asset</th>
                          <th>Observed Value</th>
                          <th>Analyst Context</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lastResult.structuredRows.map((row) => (
                          <tr key={row.field}>
                            <td><strong>{row.field}</strong></td>
                            <td className="cb-mono">{row.value}</td>
                            <td>{row.note || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              <div className="cb-card-blue">
                Select any of the 7 simulated analyst tools above and click <strong>Run</strong> (or click a sample query) to generate credible DNS, WHOIS/RDAP, route, email, search, or correlation output. Try probing <code className="cb-mono">203.0.113.50</code> with Route Analysis to see the live scope guardrail in action!
              </div>
            )}
          </div>

          {/* Right Panel: Evidence Capture + Recent Query Log */}
          <div className="cb-stack">
            <div className="cb-card cb-stack-sm">
              <h3 className="cb-card-title" style={{ margin: 0 }}>
                <PlusCircle size={16} color="#1d4ed8" /> Capture Structured Evidence
              </h3>
              <p className="cb-muted" style={{ margin: 0 }}>
                Review and refine the finding, interpretation, confidence, and limitations before logging an official Evidence ID.
              </p>
              <div>
                <label className="cb-label">Finding</label>
                <textarea
                  className="cb-textarea"
                  rows={2}
                  value={evFinding}
                  onChange={(e) => setEvFinding(e.target.value)}
                  placeholder="Run a tool first or write your observed finding..."
                />
              </div>
              <div>
                <label className="cb-label">Analyst Interpretation</label>
                <textarea
                  className="cb-textarea"
                  rows={2}
                  value={evInterp}
                  onChange={(e) => setEvInterp(e.target.value)}
                />
              </div>
              <div className="cb-grid-2">
                <div>
                  <label className="cb-label">Confidence</label>
                  <select
                    className="cb-select"
                    value={evConf}
                    onChange={(e) => setEvConf(e.target.value as ConfidenceLevel)}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="cb-label">Relevance</label>
                  <select
                    className="cb-select"
                    value={evRel}
                    onChange={(e) => setEvRel(e.target.value as 'Critical' | 'High' | 'Medium' | 'Low')}
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="cb-label">Limitations / Caveats</label>
                <input
                  type="text"
                  className="cb-input"
                  value={evLim}
                  onChange={(e) => setEvLim(e.target.value)}
                  placeholder="e.g., Passive DNS snapshot only; redaction limits owner name"
                />
              </div>
              <button
                type="button"
                className="cb-btn cb-btn-primary"
                disabled={!lastResult || !evFinding.trim()}
                onClick={handleSaveEvidence}
              >
                <PlusCircle size={14} /> Add to Evidence Portfolio
              </button>
            </div>

            <div className="cb-card cb-stack-sm">
              <h3 className="cb-card-title" style={{ margin: 0 }}>
                Session Query Audit Trail ({state.workspaceQueriesRun.length})
              </h3>
              {state.workspaceQueriesRun.length === 0 ? (
                <div className="cb-muted">No tool queries executed yet in this workspace.</div>
              ) : (
                <div className="cb-stack-sm" style={{ maxHeight: 220, overflowY: 'auto' }}>
                  {state.workspaceQueriesRun.slice(0, 12).map((q) => (
                    <div
                      key={q.id}
                      style={{
                        border: '1px solid var(--border-light)',
                        borderRadius: 6,
                        padding: '6px 9px',
                        fontSize: 12,
                      }}
                    >
                      <div className="cb-between">
                        <strong>{q.tool}</strong>
                        <span className="cb-muted">{q.timestamp.slice(11, 19)} UTC</span>
                      </div>
                      <div className="cb-mono" style={{ color: 'var(--blue-600)' }}>{q.query}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WORKPLACE TICKET CB-RECON-01 */}
      {subTab === 'ticket' && (
        <div className="cb-split-main">
          <div className="cb-stack">
            <div className="cb-card cb-stack-sm">
              <div className="cb-between">
                <div>
                  <span className="cb-badge cb-badge-blue">{CB_RECON_01_TICKET.ticketId}</span>{' '}
                  <span className="cb-badge cb-badge-red">{CB_RECON_01_TICKET.priority}</span>
                </div>
                <span className="cb-muted">Time Allocation: {CB_RECON_01_TICKET.timeAllocation}</span>
              </div>
              <h2 style={{ margin: '4px 0 0', fontSize: 18 }}>{CB_RECON_01_TICKET.title}</h2>
              <div className="cb-muted">
                <strong>Assigned Role:</strong> {CB_RECON_01_TICKET.assignedRole} •{' '}
                <strong>Manager:</strong> {CB_RECON_01_TICKET.manager}
              </div>
              <p style={{ margin: '6px 0 0' }}>{CB_RECON_01_TICKET.scenario}</p>

              <label
                className={state.ticket.scopeConfirmed ? 'cb-card-green' : 'cb-card-amber'}
                style={{ display: 'flex', gap: 10, alignItems: 'center', cursor: 'pointer', marginTop: 6 }}
              >
                <input
                  type="checkbox"
                  checked={state.ticket.scopeConfirmed}
                  onChange={(e) =>
                    updateTicket((p) => ({
                      ...p,
                      scopeConfirmed: e.target.checked,
                      status: e.target.checked && p.status === 'Open' ? 'In Progress' : p.status,
                    }))
                  }
                />
                <span>
                  <strong>Mandatory Scope Confirmation:</strong> I confirm I have reviewed the authorized assets (
                  <code className="cb-mono">atlasmeridian.example</code>, <code className="cb-mono">atlas-dev.example</code>,{' '}
                  <code className="cb-mono">198.51.100.0/24</code>) and will NOT actively probe prohibited third-party or divested infrastructure.
                </span>
              </label>
            </div>

            {/* 14 Required Tasks */}
            <div className="cb-card cb-stack-sm">
              <div className="cb-between">
                <h3 className="cb-card-title" style={{ margin: 0 }}>
                  <ClipboardList size={16} color="#1d4ed8" /> Required Analyst Tasks ({state.ticket.completedTasks.length}/14)
                </h3>
                <button type="button" className="cb-btn cb-btn-sm" onClick={() => setSubTab('tools')}>
                  Switch to Tools
                </button>
              </div>
              <div className="cb-grid-2">
                {CB_RECON_01_TICKET.requiredTasks.map((t) => {
                  const done = state.ticket.completedTasks.includes(t.id);
                  return (
                    <label
                      key={t.id}
                      style={{
                        display: 'flex',
                        gap: 8,
                        padding: '8px 10px',
                        borderRadius: 7,
                        border: `1px solid ${done ? '#10b981' : 'var(--border-light)'}`,
                        background: done ? '#ecfdf5' : '#fff',
                        cursor: 'pointer',
                        fontSize: 12.5,
                      }}
                    >
                      <input type="checkbox" checked={done} onChange={() => toggleTicketTask(t.id)} />
                      <span>{t.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Analyst Deliverables */}
            <div className="cb-card cb-stack">
              <h3 className="cb-card-title" style={{ margin: 0 }}>Workplace Ticket Deliverables</h3>
              <div>
                <label className="cb-label">Collection Plan (Passive-First Strategy)</label>
                <textarea
                  className="cb-textarea"
                  rows={2}
                  value={state.ticket.collectionPlan}
                  onChange={(e) => updateTicket((p) => ({ ...p, collectionPlan: e.target.value }))}
                  placeholder="Outline sequence: Search intel → Corporate filings → WHOIS/RDAP → DNS → Scoped route → Email posture..."
                />
              </div>
              <div>
                <label className="cb-label">Explicit Limitations &amp; Boundaries</label>
                <textarea
                  className="cb-textarea"
                  rows={2}
                  value={state.ticket.limitationsNote}
                  onChange={(e) => updateTicket((p) => ({ ...p, limitationsNote: e.target.value }))}
                  placeholder="Document GDPR redactions, search index cache lag, ICMP filtered hop, and excluded third-party assets..."
                />
              </div>
              <div>
                <label className="cb-label">Manager Brief (Concise 3–5 Sentence Executive Briefing)</label>
                <textarea
                  className="cb-textarea"
                  rows={3}
                  value={state.ticket.managerBrief}
                  onChange={(e) => updateTicket((p) => ({ ...p, managerBrief: e.target.value }))}
                  placeholder="Summarize top verified exposures (staging portal/PDF, DMARC sp=none, lookalike domain), confidence, and immediate next recommendations..."
                />
              </div>
            </div>
          </div>

          {/* Ticket Completion Criteria Sidebar */}
          <div className="cb-card cb-stack">
            <h3 className="cb-card-title" style={{ margin: 0 }}>Ticket Completion Criteria</h3>
            <div className="cb-stack-sm" style={{ fontSize: 13 }}>
              <div className="cb-row">
                <CheckCircle2 size={15} color={state.ticket.scopeConfirmed ? '#059669' : '#cbd5e1'} />
                <span>Scope authorization confirmed</span>
              </div>
              <div className="cb-row">
                <CheckCircle2 size={15} color={state.ticket.completedTasks.length >= 10 ? '#059669' : '#cbd5e1'} />
                <span>≥ 10/14 checklist tasks completed ({state.ticket.completedTasks.length}/14)</span>
              </div>
              <div className="cb-row">
                <CheckCircle2 size={15} color={state.evidence.length >= 4 ? '#059669' : '#cbd5e1'} />
                <span>≥ 4 Evidence Records logged ({state.evidence.length} logged)</span>
              </div>
              <div className="cb-row">
                <CheckCircle2 size={15} color={state.ticket.managerBrief.trim().length >= 25 ? '#059669' : '#cbd5e1'} />
                <span>Manager Brief drafted (≥ 25 chars)</span>
              </div>
            </div>

            <button
              type="button"
              className="cb-btn cb-btn-primary"
              disabled={!canSubmitTicket}
              onClick={submitTicket}
            >
              {state.ticket.status === 'Submitted'
                ? 'Ticket CB-RECON-01 Submitted ✓'
                : 'Submit CB-RECON-01 to Manager'}
            </button>

            <button type="button" className="cb-btn" onClick={() => navigate('portfolio')}>
              Build Full Reconnaissance Report <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
