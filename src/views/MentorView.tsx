import React, { useState } from 'react';
import { Bot, Send, ShieldAlert, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUPPLEMENTARY_CURRICULUM_NODES } from '../data/curriculum';
import { LABS_CATALOG } from '../data/labsData';
import { TELUGU_EXPLANATIONS } from '../data/careerAndSources';

const MENTOR_MODES = [
  'Teach me',
  'Explain simply',
  'Explain technically',
  'Show a visual',
  'Give me an example',
  'Give me a hint',
  'Troubleshoot',
  'Challenge me',
  'Quiz me',
  'Help with my report',
  'Connect this to a job',
  'Explain in Telugu',
] as const;

export type MentorMode = (typeof MENTOR_MODES)[number];

export const MentorCorePanel: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { state, metrics, addMentorMessage, navigate } = useApp();
  const [question, setQuestion] = useState('');
  const [activeMode, setActiveMode] = useState<MentorMode>('Teach me');

  const currentTopic =
    SUPPLEMENTARY_CURRICULUM_NODES.find((t) => t.id === state.navigation.currentTopicId) ||
    SUPPLEMENTARY_CURRICULUM_NODES[1];
  const currentLab =
    LABS_CATALOG.find((l) => l.id === state.navigation.currentLabId) || LABS_CATALOG[0];

  const contextSnapshot = `Route: ${state.navigation.lastRoute} | Topic: ${currentTopic.code} (${state.navigation.currentStage}) | Lab: ${currentLab.number} | Evidence: ${metrics.evidenceCount} | Hints: ${state.mentorHintsUsed}`;

  const generateDeterministicMentorReply = (mode: MentorMode, userPrompt: string): string => {
    const s = currentTopic.sevenStage;
    const ql = userPrompt.toLowerCase();

    if (mode === 'Explain in Telugu') {
      const telugu = TELUGU_EXPLANATIONS[currentTopic.id] || TELUGU_EXPLANATIONS['m02-foundations'];
      return `[తెలుగు వివరణ — ${currentTopic.code}: ${currentTopic.title}]\n\n${telugu}\n\nతదుపరి అడుగు: ${currentLab.number} (${currentLab.title}) లో ప్రాక్టికల్ అభ్యాసం చేసి Evidence సేవ్ చేయండి.`;
    }

    if (mode === 'Explain simply' && s) {
      return `[Simple Explanation — ${currentTopic.code}]\n${s.understand.simple}\n\nAnalogy: ${s.understand.analogy}`;
    }

    if (mode === 'Explain technically' && s) {
      return `[Technical Deep-Dive — ${currentTopic.code}]\n${s.understand.technical}\n\nKey Terms: ${s.learn.terminology.map((t) => `${t.term} (${t.definition})`).join(' | ')}`;
    }

    if (mode === 'Show a visual') {
      return `[Visual Recommendation for ${currentTopic.code}]\nThe best interactive visualization for your current topic is in the Concept Explorer (${currentTopic.linkedConceptId || 'dns-architecture'}).\n• In DNS Architecture, click Client → Resolver → Root → TLD → Authoritative NS.\n• In Stage 2 (UNDERSTAND) of Learn, click "Show diagram" to inspect each interactive component node.`;
    }

    if (mode === 'Give me an example' && s) {
      return `[Real-World Atlas Meridian Example — ${currentTopic.code}]\n${s.understand.realWorldExample}`;
    }

    if (mode === 'Give me a hint' && s) {
      return `[Progressive Hint #${state.mentorHintsUsed + 1} — ${currentTopic.code} / ${currentLab.number}]\nWithout spoiling the full answer: ${s.troubleshoot.hint}\nCheck your current Evidence Portfolio (${metrics.evidenceCount} items) and verify you have explicitly recorded limitations before finalizing.`;
    }

    if (mode === 'Troubleshoot' && s) {
      return `[Troubleshooting Guide — ${currentTopic.code}]\nCommon Failure Symptom: ${s.troubleshoot.symptom}\nDiagnostic First Step: Never jump to a conclusion from one output. Run a corroborating primary check (e.g., apex MX instead of guessed hostnames, RIR ASN check for CNAME IPs, or DKIM+DMARC check when SPF fails).`;
    }

    if (mode === 'Challenge me' && s) {
      return `[Stretch Challenge — ${currentTopic.code}]\n${s.upskill.advancedChallenge}\nHarder Scenario: ${s.upskill.harderScenario}`;
    }

    if (mode === 'Quiz me' && s) {
      return `[Quick Check — ${currentTopic.code}]\n${s.perform.miniChallenge.prompt}\nOptions:\n${s.perform.miniChallenge.options.map((o, i) => `${i + 1}) ${o}`).join('\n')}\n(Head to Learn → Stage 3 PERFORM or Assessment to grade your answer!)`;
    }

    if (mode === 'Help with my report') {
      return `[Report Coaching — Current Report Completion: ${metrics.reportCompletionPct}%]\nYou currently have ${metrics.evidenceCount} Evidence Records and ${state.reportDraft.findings.length} structured findings.\nChecklist for a manager-ready CB-RECON-01 report:\n1. Cite specific Evidence IDs (EV-001, EV-002...) inside every finding.\n2. Clearly separate Confirmed Facts from Medium-confidence job-board clues.\n3. Explicitly fill the Limitations section (GDPR redaction, search cache lag, filtered Hop 6, excluded third-party CDN/NordData).`;
    }

    if (mode === 'Connect this to a job' && s) {
      return `[Career Connection — ${currentTopic.code}]\nRelevant Roles: ${s.employ.roles.join(', ')}.\nWorkplace Tasks: ${s.employ.workplaceTasks.join('; ')}.\nSample Resume Bullet (once backed by your completed labs): "${s.employ.resumeEvidenceExample}"\nNote: Module 02 is a strong foundation, not a standalone job guarantee—pair with scanning, SIEM, and vulnerability analysis skills.`;
    }

    // Custom keyword-aware Teach Me fallback
    if (ql.includes('dmarc') || ql.includes('spf') || ql.includes('dkim')) {
      return `[Guided Mentor — Email Auth]\nSPF checks authorized sending IPs; DKIM cryptographically signs the message; DMARC enforces alignment with the visible From: domain. Forwarding can break SPF while DKIM still passes! Inspect Lab 07 Sample B to see this live.`;
    }
    if (ql.includes('cname') || ql.includes('cdn') || ql.includes('dns')) {
      return `[Guided Mentor — DNS]\nAlways check CNAME chains before attributing an IP to Atlas Meridian. For example, portal.atlasmeridian.example aliases to EdgeCDN (203.0.113.50), which is third-party infrastructure outside active probing scope.`;
    }
    if (ql.includes('traceroute') || ql.includes('* * *') || ql.includes('hop')) {
      return `[Guided Mentor — Route Analysis]\nIntermediate "* * *" hops in traceroute usually mean a firewall/router is dropping ICMP Time Exceeded replies while still forwarding packets—verify whether downstream hops respond cleanly before diagnosing an outage.`;
    }

    return `[Guided Teaching — ${currentTopic.code}: ${currentTopic.title}]\nObjective: ${s?.learn.objective || currentTopic.summary}\nWhat: ${s?.learn.what || currentTopic.summary}\nNext Recommended Action: ${metrics.todaysMission.title} (${metrics.todaysMission.ctaLabel}).`;
  };

  const triggerMode = (mode: MentorMode, customText?: string) => {
    setActiveMode(mode);
    const studentText = customText?.trim() || `[Mode: ${mode}] Help me with ${currentTopic.code} (${currentTopic.title})`;
    addMentorMessage({ role: 'student', mode, text: studentText, contextSnapshot }, false);
    const reply = generateDeterministicMentorReply(mode, studentText);
    addMentorMessage({ role: 'mentor', mode, text: reply, contextSnapshot }, mode === 'Give me a hint');
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    triggerMode(activeMode, question);
    setQuestion('');
  };

  return (
    <div className="cb-stack">
      <div className="cb-card-amber" style={{ fontSize: 12 }}>
        <div className="cb-row">
          <ShieldAlert size={15} color="#b45309" />
          <strong>Guided Mentor Prototype (Offline Rule-Based Engine):</strong> No live external LLM or internet search is connected. Responses are deterministic, curriculum-grounded, and aware of your live progress. Ready for future local backend adapter (e.g. local Ollama API via server proxy—never a browser API key).
        </div>
      </div>

      {/* Live Context Awareness Strip */}
      <div className="cb-card-blue" style={{ padding: '8px 12px', fontSize: 12 }}>
        <strong>Live Context Snapshot:</strong> {contextSnapshot}
      </div>

      {/* 12 Mentor Mode Buttons */}
      <div className="cb-row">
        {MENTOR_MODES.map((m) => (
          <button
            key={m}
            type="button"
            className={`cb-btn cb-btn-sm ${activeMode === m ? 'cb-btn-blue' : ''}`}
            onClick={() => triggerMode(m)}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Conversation Thread */}
      <div
        className="cb-card cb-stack-sm"
        style={{ maxHeight: compact ? 300 : 410, overflowY: 'auto', background: '#f8fbff' }}
      >
        {state.mentorMessages.map((msg) => (
          <div
            key={msg.id}
            style={{
              alignSelf: msg.role === 'student' ? 'flex-end' : 'flex-start',
              maxWidth: '88%',
              padding: '10px 13px',
              borderRadius: 10,
              background: msg.role === 'student' ? '#0f2544' : '#ffffff',
              color: msg.role === 'student' ? '#ffffff' : 'var(--text-primary)',
              border: msg.role === 'student' ? 'none' : '1px solid var(--border-light)',
              whiteSpace: 'pre-wrap',
              fontSize: 13,
            }}
          >
            <div style={{ fontSize: 10.5, opacity: 0.72, marginBottom: 4, fontWeight: 700 }}>
              {msg.role === 'student' ? 'YOU' : 'CYBERBODHA GUIDED MENTOR (PROTOTYPE)'} • {msg.mode}
            </div>
            <div>{msg.text}</div>
          </div>
        ))}
      </div>

      <form className="cb-row" onSubmit={handleSend}>
        <input
          type="text"
          className="cb-input"
          style={{ flex: 1 }}
          placeholder="Ask a contextual question (e.g., Why did SPF fail? Explain CNAME, Help with my report)..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button type="submit" className="cb-btn cb-btn-primary">
          <Send size={14} /> Ask Mentor
        </button>
      </form>

      {!compact && (
        <div className="cb-card cb-row" style={{ justifyContent: 'space-between' }}>
          <span className="cb-muted">
            <Sparkles size={13} /> Need deeper visual clarity? Jump straight to interactive diagrams or troubleshooting.
          </span>
          <div className="cb-row">
            <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('concepts')}>
              Open Concept Explorer
            </button>
            <button type="button" className="cb-btn cb-btn-sm" onClick={() => navigate('troubleshooting')}>
              Open Troubleshooting
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const MentorView: React.FC = () => (
  <div className="cb-stack">
    <div className="cb-page-header">
      <div>
        <h1 className="cb-page-title">
          <Bot size={22} color="#1d4ed8" /> Contextual AI Mentor
          <span className="cb-badge cb-badge-amber">Guided Mentor Prototype (No Live LLM)</span>
        </h1>
        <p className="cb-page-subtitle">
          Curriculum-grounded contextual coaching across 12 study modes—including Telugu explanations, report feedback, and progressive hints—without fabricated AI claims.
        </p>
      </div>
    </div>
    <MentorCorePanel />
  </div>
);

export const MentorDrawer: React.FC = () => {
  const { mentorDrawerOpen, setMentorDrawerOpen } = useApp();
  if (!mentorDrawerOpen) return null;
  return (
    <div className="cb-modal-backdrop" onClick={() => setMentorDrawerOpen(false)}>
      <div className="cb-modal cb-stack" style={{ maxWidth: 780 }} onClick={(e) => e.stopPropagation()}>
        <div className="cb-between">
          <div className="cb-row">
            <Bot size={18} color="#1d4ed8" />
            <strong>CyberBodha Guided Mentor Prototype</strong>
            <span className="cb-badge cb-badge-amber">Offline Rule-Based</span>
          </div>
          <button
            type="button"
            className="cb-btn cb-btn-sm"
            aria-label="Close mentor drawer"
            onClick={() => setMentorDrawerOpen(false)}
          >
            <X size={14} /> Close
          </button>
        </div>
        <MentorCorePanel compact />
      </div>
    </div>
  );
};
