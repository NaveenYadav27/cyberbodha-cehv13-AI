import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileAudio,
  FileText,
  History,
  Layers,
  Lock,
  MicOff,
  Plus,
  RotateCcw,
  Save,
  Sliders,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DEFAULT_SCENE_ORDER,
  ORG_SCENARIO_PRESETS,
} from '../data/module01PilotData';
import {
  deleteAudioBlob,
  readAudioDuration,
  saveAudioBlob,
} from '../storage/audioStore';
import {
  AuthoringApproach,
  OrgScenarioPresetId,
  PilotLanguage,
  PilotQuizQuestion,
  PilotSceneId,
} from '../types/module01Pilot';

type StudioTab = 'scenario' | 'scenes' | 'audio' | 'quiz' | 'publish';

export const InstructorStudioView: React.FC = () => {
  const {
    state,
    instructorModeUnlocked,
    setInstructorModalOpen,
    lockInstructorMode,
    updateModule01Pilot,
    navigate,
  } = useApp();
  const studio = state.module01Pilot.studio;

  const [tab, setTab] = useState<StudioTab>('scenario');
  const [editingSceneId, setEditingSceneId] = useState<PilotSceneId>(studio.sceneOrder[0]);
  const [uploadSceneId, setUploadSceneId] = useState<PilotSceneId>('scene-1-scenario');
  const [uploadLang, setUploadLang] = useState<PilotLanguage>('en');
  const [uploadLabel, setUploadLabel] = useState('');
  const [uploadFeedback, setUploadFeedback] = useState<string | null>(null);
  const [publishNote, setPublishNote] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Add Quiz Question Form State
  const [newQPromptEn, setNewQPromptEn] = useState('');
  const [newQPromptTe, setNewQPromptTe] = useState('');
  const [newQType, setNewQType] = useState<PilotQuizQuestion['type']>('mcq');
  const [newQTopic, setNewQTopic] = useState<PilotQuizQuestion['topic']>('Confidentiality');
  const [newQOpts, setNewQOpts] = useState<[string, string, string, string]>(['', '', '', '']);
  const [newQCorrect, setNewQCorrect] = useState(0);
  const [newQExpEn, setNewQExpEn] = useState('');

  const showSaved = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(null), 3200);
  };

  const setApproach = (approach: AuthoringApproach) => {
    updateModule01Pilot((prev) => ({
      ...prev,
      studio: { ...prev.studio, authoringApproach: approach },
    }));
    if (approach === 'storyboard') setTab('scenes');
    if (approach === 'script') setTab('scenes');
    if (approach === 'live_refine') setTab('audio');
  };

  const moveScene = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= studio.sceneOrder.length) return;
    updateModule01Pilot((prev) => {
      const nextOrder = [...prev.studio.sceneOrder];
      const [item] = nextOrder.splice(idx, 1);
      nextOrder.splice(target, 0, item);
      return {
        ...prev,
        studio: { ...prev.studio, sceneOrder: nextOrder },
      };
    });
    showSaved('Scene order updated.');
  };

  const resetSceneOrder = () => {
    updateModule01Pilot((prev) => ({
      ...prev,
      studio: { ...prev.studio, sceneOrder: [...DEFAULT_SCENE_ORDER] },
    }));
    showSaved('Scene order restored to default 1–8 sequence.');
  };

  const updateSceneField = (
    sceneId: PilotSceneId,
    field: 'explanation' | 'transcript' | 'interactionInstruction' | 'guidedPausePrompt',
    lang: PilotLanguage,
    value: string
  ) => {
    updateModule01Pilot((prev) => ({
      ...prev,
      studio: {
        ...prev.studio,
        scenes: {
          ...prev.studio.scenes,
          [sceneId]: {
            ...prev.studio.scenes[sceneId],
            [field]: {
              ...prev.studio.scenes[sceneId][field],
              [lang]: value,
            },
          },
        },
      },
    }));
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFeedback('Saving instructor audio asset to local IndexedDB...');
    const id = `audio-${uploadSceneId}-${uploadLang}-${Date.now()}`;
    const durationSec = await readAudioDuration(file);
    const res = await saveAudioBlob(id, file, file.name);

    updateModule01Pilot((prev) => {
      // Replace any previous asset for the same (sceneId, language)
      const filtered = prev.studio.audioAssets.filter(
        (a) => !(a.sceneId === uploadSceneId && a.language === uploadLang)
      );
      return {
        ...prev,
        studio: {
          ...prev.studio,
          audioAssets: [
            {
              id,
              sceneId: uploadSceneId,
              language: uploadLang,
              fileName: file.name,
              mimeType: file.type || 'audio/mpeg',
              sizeBytes: file.size,
              durationSec,
              uploadedAt: new Date().toISOString(),
              label:
                uploadLabel.trim() ||
                `${prev.studio.scenes[uploadSceneId].shortLabel} (${uploadLang.toUpperCase()})`,
            },
            ...filtered,
          ],
        },
      };
    });

    setUploadLabel('');
    setUploadFeedback(
      `Uploaded "${file.name}" (${Math.round(file.size / 1024)} KB) and mapped to ${
        studio.scenes[uploadSceneId].shortLabel
      } [${uploadLang.toUpperCase()}] (${res.storage}).`
    );
    e.target.value = '';
  };

  const handleDeleteAudio = async (assetId: string) => {
    await deleteAudioBlob(assetId);
    updateModule01Pilot((prev) => ({
      ...prev,
      studio: {
        ...prev.studio,
        audioAssets: prev.studio.audioAssets.filter((a) => a.id !== assetId),
      },
    }));
    showSaved('Audio asset removed.');
  };

  const handleReassignAudioScene = (assetId: string, newSceneId: PilotSceneId) => {
    updateModule01Pilot((prev) => ({
      ...prev,
      studio: {
        ...prev.studio,
        audioAssets: prev.studio.audioAssets.map((a) =>
          a.id === assetId ? { ...a, sceneId: newSceneId } : a
        ),
      },
    }));
    showSaved('Audio scene mapping updated.');
  };

  const handleAddQuestion = () => {
    if (!newQPromptEn.trim() || newQOpts.some((o) => !o.trim())) return;
    const newQ: PilotQuizQuestion = {
      id: `q-custom-${Date.now()}`,
      type: newQType,
      topic: newQTopic,
      prompt: {
        en: newQPromptEn.trim(),
        te: newQPromptTe.trim() || newQPromptEn.trim(),
      },
      options: [...newQOpts],
      correctIndex: newQCorrect,
      explanation: {
        en: newQExpEn.trim() || 'Instructor-authored assessment item.',
        te: newQExpEn.trim() || 'బోధకుడు రూపొందించిన ప్రశ్న.',
      },
      revisionSceneId: 'scene-3-cia-triad',
      revisionNote: 'Review Scene 3 — Interactive CIA Triad.',
    };
    updateModule01Pilot((prev) => ({
      ...prev,
      studio: {
        ...prev.studio,
        quizQuestions: [...prev.studio.quizQuestions, newQ],
      },
    }));
    setNewQPromptEn('');
    setNewQPromptTe('');
    setNewQOpts(['', '', '', '']);
    setNewQExpEn('');
    showSaved('Added new assessment question.');
  };

  const handleDeleteQuestion = (qId: string) => {
    if (studio.quizQuestions.length <= 1) return;
    updateModule01Pilot((prev) => ({
      ...prev,
      studio: {
        ...prev.studio,
        quizQuestions: prev.studio.quizQuestions.filter((q) => q.id !== qId),
      },
    }));
    showSaved('Question removed.');
  };

  const handlePublishVersion = () => {
    const parts = studio.currentVersion.replace(/^v/, '').split('.');
    const major = Number(parts[0]) || 1;
    const minor = (Number(parts[1]) || 0) + 1;
    const nextVersion = `v${major}.${minor}`;

    updateModule01Pilot((prev) => ({
      ...prev,
      studio: {
        ...prev.studio,
        currentVersion: nextVersion,
        publishedVersions: [
          {
            version: nextVersion,
            publishedAt: new Date().toISOString(),
            notes:
              publishNote.trim() ||
              `Published pilot updates via ${prev.studio.authoringApproach} workflow`,
            authoringApproach: prev.studio.authoringApproach,
          },
          ...prev.studio.publishedVersions,
        ],
      },
    }));
    setPublishNote('');
    showSaved(`Published lesson version ${nextVersion}!`);
  };

  const editingScene = studio.scenes[editingSceneId];

  const approaches: {
    id: AuthoringApproach;
    label: string;
    desc: string;
  }[] = [
    {
      id: 'storyboard',
      label: 'Storyboard First',
      desc: 'Arrange visual scene sequence & interaction prompts first.',
    },
    {
      id: 'script',
      label: 'Script First',
      desc: 'Draft English & Telugu scripts and explanations before recording.',
    },
    {
      id: 'live_refine',
      label: 'Live Teaching → Refine',
      desc: 'Log post-class notes & upload recordings (Live Capture: Planned).',
    },
    {
      id: 'combined',
      label: 'Combined Workflow',
      desc: 'Edit scenarios, scenes, narration audio, and quiz in one workspace.',
    },
  ];

  if (!instructorModeUnlocked) {
    return (
      <div className="cb-stack">
        <div className="cb-card cb-stack" style={{ maxWidth: 640, margin: '24px auto', borderTop: '4px solid var(--navy-800)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Lock size={22} color="#1d4ed8" />
            <h1 style={{ margin: 0, fontSize: 19, color: 'var(--navy-950)' }}>
              Instructor Studio Restricted — Student Mode Active
            </h1>
          </div>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
            This workspace is reserved for course instructors to author lesson scenarios, upload
            narration recordings, and manage assessments. Student Mode keeps these tools hidden so
            learners stay focused on their mission.
          </p>
          <div className="cb-row">
            <button
              type="button"
              className="cb-btn cb-btn-primary"
              onClick={() => navigate('m01-pilot')}
            >
              Return to Student Learning Workspace
            </button>
            <button
              type="button"
              className="cb-btn"
              onClick={() => setInstructorModalOpen(true)}
            >
              <Lock size={14} /> Unlock Instructor Mode (PIN Required)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cb-stack">
      {/* Page Header */}
      <div className="cb-page-header">
        <div>
          <h1 className="cb-page-title">
            <Sliders size={21} color="#1d4ed8" />
            Instructor Studio — Module 01 Pilot
            <span className="cb-badge cb-badge-blue">Version {studio.currentVersion}</span>
          </h1>
          <p className="cb-page-subtitle">
            Author and manage <strong>Elements of Information Security (CIA Triad)</strong>:
            configure daily-life scenarios, edit EN/TE scripts, reorder scenes, upload real
            instructor narration audio, manage assessment items, and publish versions.
          </p>
        </div>

        <div className="cb-row">
          <button
            type="button"
            className="cb-btn cb-btn-blue"
            onClick={() => navigate('m01-pilot')}
          >
            <Eye size={14} /> Preview Lesson as Student
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-primary"
            onClick={() => setTab('publish')}
          >
            <Save size={14} /> Save &amp; Publish
          </button>
          <button
            type="button"
            className="cb-btn cb-btn-danger"
            onClick={lockInstructorMode}
          >
            <Lock size={14} /> Lock Instructor Mode
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="cb-card-green" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <CheckCircle2 size={16} color="#059669" />
          <strong>{savedNotice}</strong>
        </div>
      )}

      {/* Four Authoring Approaches Selector */}
      <div className="cb-card">
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--navy-800)', marginBottom: 8 }}>
          SELECT INSTRUCTOR AUTHORING APPROACH
        </div>
        <div className="cb-grid-4" style={{ gap: 10 }}>
          {approaches.map((ap) => {
            const active = studio.authoringApproach === ap.id;
            return (
              <button
                key={ap.id}
                type="button"
                onClick={() => setApproach(ap.id)}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  border: `1.5px solid ${active ? '#1d4ed8' : 'var(--border-light)'}`,
                  background: active ? '#eff6ff' : '#ffffff',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--navy-950)' }}>
                  {ap.label}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 3 }}>
                  {ap.desc}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Studio Navigation Tabs */}
      <div className="cb-tabs">
        <button
          type="button"
          className={`cb-tab ${tab === 'scenario' ? 'active' : ''}`}
          onClick={() => setTab('scenario')}
        >
          <Building2 size={14} /> 1. Daily-Life Scenario
        </button>
        <button
          type="button"
          className={`cb-tab ${tab === 'scenes' ? 'active' : ''}`}
          onClick={() => setTab('scenes')}
        >
          <Layers size={14} /> 2. Scenes, Order &amp; Scripts
        </button>
        <button
          type="button"
          className={`cb-tab ${tab === 'audio' ? 'active' : ''}`}
          onClick={() => setTab('audio')}
        >
          <FileAudio size={14} /> 3. Voice &amp; Audio Assets ({studio.audioAssets.length})
        </button>
        <button
          type="button"
          className={`cb-tab ${tab === 'quiz' ? 'active' : ''}`}
          onClick={() => setTab('quiz')}
        >
          <ClipboardCheck size={14} /> 4. Assessment Editor ({studio.quizQuestions.length})
        </button>
        <button
          type="button"
          className={`cb-tab ${tab === 'publish' ? 'active' : ''}`}
          onClick={() => setTab('publish')}
        >
          <History size={14} /> 5. Publish &amp; Versions
        </button>
      </div>

      {/* TAB 1: DAILY-LIFE SCENARIO */}
      {tab === 'scenario' && (
        <div className="cb-card cb-stack">
          <h3 className="cb-card-title">Configure Daily-Life Organization Scenario</h3>
          <div className="cb-grid-2">
            <div>
              <label className="cb-label" htmlFor="studio-org-preset">
                Default Active Organization for Students
              </label>
              <select
                id="studio-org-preset"
                className="cb-select"
                value={studio.selectedOrgPreset}
                onChange={(e) => {
                  updateModule01Pilot((prev) => ({
                    ...prev,
                    studio: {
                      ...prev.studio,
                      selectedOrgPreset: e.target.value as OrgScenarioPresetId,
                    },
                  }));
                  showSaved('Default organization scenario updated.');
                }}
              >
                <option value="university">University — Horizon University (Default)</option>
                <option value="hospital">Hospital — Arogya General Hospital</option>
                <option value="bank">Bank — NavaTrust Digital Bank</option>
                <option value="company">Company — VedaTech Software Corp</option>
                <option value="custom">Custom Organization (Edited Below)</option>
              </select>
            </div>

            <div className="cb-card-blue" style={{ padding: '10px 12px', fontSize: 12.5 }}>
              <strong>Active Preset Preview:</strong>{' '}
              {studio.selectedOrgPreset === 'custom'
                ? studio.customOrgName
                : ORG_SCENARIO_PRESETS[studio.selectedOrgPreset].name}
              <div style={{ color: 'var(--text-secondary)', marginTop: 4 }}>
                Changes apply immediately in Scene 1, Scene 2, and Scene 3 when previewing as a
                student.
              </div>
            </div>
          </div>

          <div className="cb-stack-sm" style={{ borderTop: '1px solid var(--border-light)', paddingTop: 12 }}>
            <strong style={{ fontSize: 13.5, color: 'var(--navy-900)' }}>
              Custom Organization Details (Used when &ldquo;Custom Organization&rdquo; is selected)
            </strong>
            <div className="cb-grid-2">
              <div>
                <label className="cb-label" htmlFor="custom-org-name">
                  Organization Name
                </label>
                <input
                  id="custom-org-name"
                  className="cb-input"
                  value={studio.customOrgName}
                  onChange={(e) =>
                    updateModule01Pilot((prev) => ({
                      ...prev,
                      studio: { ...prev.studio, customOrgName: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label className="cb-label" htmlFor="custom-org-tagline">
                  Scenario Tagline (English)
                </label>
                <input
                  id="custom-org-tagline"
                  className="cb-input"
                  value={studio.customOrgTaglineEn}
                  onChange={(e) =>
                    updateModule01Pilot((prev) => ({
                      ...prev,
                      studio: { ...prev.studio, customOrgTaglineEn: e.target.value },
                    }))
                  }
                />
              </div>
            </div>
            <div>
              <label className="cb-label" htmlFor="custom-org-intro">
                Daily-Life Intro Story (English)
              </label>
              <textarea
                id="custom-org-intro"
                className="cb-textarea"
                value={studio.customOrgIntroEn}
                onChange={(e) =>
                  updateModule01Pilot((prev) => ({
                    ...prev,
                    studio: { ...prev.studio, customOrgIntroEn: e.target.value },
                  }))
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SCENES, ORDER & SCRIPTS */}
      {tab === 'scenes' && (
        <div className="cb-split-left">
          {/* Scene Order Manager */}
          <div className="cb-card cb-stack-sm">
            <div className="cb-between">
              <strong style={{ fontSize: 13.5, color: 'var(--navy-950)' }}>Scene Sequence</strong>
              <button type="button" className="cb-btn cb-btn-sm" onClick={resetSceneOrder}>
                <RotateCcw size={12} /> Reset
              </button>
            </div>
            {studio.sceneOrder.map((sId, idx) => {
              const sc = studio.scenes[sId];
              const active = sId === editingSceneId;
              return (
                <div
                  key={sId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    padding: '6px 8px',
                    borderRadius: 6,
                    border: `1px solid ${active ? '#2563eb' : 'var(--border-light)'}`,
                    background: active ? '#eff6ff' : '#ffffff',
                  }}
                >
                  <button
                    type="button"
                    style={{
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontWeight: active ? 700 : 500,
                      fontSize: 12.5,
                      color: 'var(--navy-950)',
                      flex: 1,
                    }}
                    onClick={() => setEditingSceneId(sId)}
                  >
                    {idx + 1}. {sc.shortLabel.replace(/^\d+\.\s*/, '')}
                  </button>
                  <div style={{ display: 'flex', gap: 2 }}>
                    <button
                      type="button"
                      className="cb-btn cb-btn-sm cb-btn-ghost"
                      style={{ padding: 3 }}
                      aria-label={`Move ${sc.shortLabel} up`}
                      disabled={idx === 0}
                      onClick={() => moveScene(idx, -1)}
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      className="cb-btn cb-btn-sm cb-btn-ghost"
                      style={{ padding: 3 }}
                      aria-label={`Move ${sc.shortLabel} down`}
                      disabled={idx === studio.sceneOrder.length - 1}
                      onClick={() => moveScene(idx, 1)}
                    >
                      <ArrowDown size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Scene Script & Instructions Editor */}
          <div className="cb-card cb-stack">
            <div className="cb-between">
              <h3 className="cb-card-title" style={{ margin: 0 }}>
                <FileText size={16} color="#1d4ed8" /> Editing: {editingScene.shortLabel}
              </h3>
              <span className="cb-badge cb-badge-blue">{editingScene.truthLevel}</span>
            </div>

            <div className="cb-grid-2">
              <div>
                <label className="cb-label">Concept Explanation (English)</label>
                <textarea
                  className="cb-textarea"
                  value={editingScene.explanation.en}
                  onChange={(e) =>
                    updateSceneField(editingSceneId, 'explanation', 'en', e.target.value)
                  }
                />
              </div>
              <div>
                <label className="cb-label">Concept Explanation (తెలుగు / Telugu)</label>
                <textarea
                  className="cb-textarea"
                  value={editingScene.explanation.te}
                  onChange={(e) =>
                    updateSceneField(editingSceneId, 'explanation', 'te', e.target.value)
                  }
                />
              </div>
            </div>

            <div className="cb-grid-2">
              <div>
                <label className="cb-label">Instructor Narration Script / Transcript (English)</label>
                <textarea
                  className="cb-textarea"
                  value={editingScene.transcript.en}
                  onChange={(e) =>
                    updateSceneField(editingSceneId, 'transcript', 'en', e.target.value)
                  }
                />
              </div>
              <div>
                <label className="cb-label">
                  Instructor Narration Script / Transcript (తెలుగు / Telugu)
                </label>
                <textarea
                  className="cb-textarea"
                  value={editingScene.transcript.te}
                  onChange={(e) =>
                    updateSceneField(editingSceneId, 'transcript', 'te', e.target.value)
                  }
                />
              </div>
            </div>

            <div className="cb-grid-2">
              <div>
                <label className="cb-label">Guided Mode Pause-and-Interact Prompt (English)</label>
                <input
                  className="cb-input"
                  value={editingScene.guidedPausePrompt.en}
                  onChange={(e) =>
                    updateSceneField(editingSceneId, 'guidedPausePrompt', 'en', e.target.value)
                  }
                />
              </div>
              <div>
                <label className="cb-label">Explore Mode Interaction Instruction (English)</label>
                <input
                  className="cb-input"
                  value={editingScene.interactionInstruction.en}
                  onChange={(e) =>
                    updateSceneField(
                      editingSceneId,
                      'interactionInstruction',
                      'en',
                      e.target.value
                    )
                  }
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: VOICE & AUDIO ASSET MANAGEMENT */}
      {tab === 'audio' && (
        <div className="cb-stack">
          {/* Honest Planned Live Recording Disclosure */}
          <div className="cb-card-amber cb-between">
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <MicOff size={18} color="#b45309" style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: 12.5, color: '#78350f' }}>
                <strong>Planned Capability — Browser Live Microphone &amp; Live-Class Capture:</strong>{' '}
                In-browser microphone recording and automatic live-teaching capture are marked as{' '}
                <strong>Planned</strong> (not yet implemented). Upload your real instructor-recorded
                English and Telugu audio files below (`.mp3`, `.wav`, `.ogg`, `.m4a`, `.webm`)—they
                persist locally in IndexedDB and play inside the Student Instructor Panel.
              </div>
            </div>
            <span className="cb-badge cb-badge-amber">Live Capture: Planned</span>
          </div>

          {/* Upload Audio Form */}
          <div className="cb-card cb-stack">
            <h3 className="cb-card-title" style={{ margin: 0 }}>
              <Upload size={16} color="#1d4ed8" /> Upload Instructor Narration Asset (English or Telugu)
            </h3>

            <div className="cb-grid-3">
              <div>
                <label className="cb-label" htmlFor="audio-scene-select">
                  Target Lesson Scene
                </label>
                <select
                  id="audio-scene-select"
                  className="cb-select"
                  value={uploadSceneId}
                  onChange={(e) => setUploadSceneId(e.target.value as PilotSceneId)}
                >
                  {studio.sceneOrder.map((sId) => (
                    <option key={sId} value={sId}>
                      {studio.scenes[sId].shortLabel}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="cb-label" htmlFor="audio-lang-select">
                  Narration Language
                </label>
                <select
                  id="audio-lang-select"
                  className="cb-select"
                  value={uploadLang}
                  onChange={(e) => setUploadLang(e.target.value as PilotLanguage)}
                >
                  <option value="en">English (Instructor Voice)</option>
                  <option value="te">Telugu / తెలుగు (Instructor Voice)</option>
                </select>
              </div>

              <div>
                <label className="cb-label" htmlFor="audio-label-input">
                  Recording Label (Optional)
                </label>
                <input
                  id="audio-label-input"
                  className="cb-input"
                  placeholder="e.g., Scene 1 Campus Walkthrough"
                  value={uploadLabel}
                  onChange={(e) => setUploadLabel(e.target.value)}
                />
              </div>
            </div>

            <div className="cb-row">
              <label className="cb-btn cb-btn-primary" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> Choose Instructor Audio File
                <input
                  type="file"
                  accept="audio/*"
                  style={{ display: 'none' }}
                  onChange={handleAudioUpload}
                />
              </label>
              <span className="cb-muted">
                Stored in dedicated local IndexedDB audio store (`cyberbodha_cehv13_audio_db`).
              </span>
            </div>

            {uploadFeedback && (
              <div className="cb-card-green" style={{ fontSize: 12.5 }}>
                {uploadFeedback}
              </div>
            )}
          </div>

          {/* Scene-by-Scene Audio Coverage Matrix */}
          <div className="cb-card cb-stack-sm">
            <h3 className="cb-card-title" style={{ margin: 0 }}>
              Narration-to-Scene Mapping &amp; Missing Asset Tracker
            </h3>
            <div className="cb-table-wrap">
              <table className="cb-table">
                <thead>
                  <tr>
                    <th>Scene</th>
                    <th>English Recording</th>
                    <th>Telugu Recording</th>
                  </tr>
                </thead>
                <tbody>
                  {studio.sceneOrder.map((sId) => {
                    const enAsset = studio.audioAssets.find(
                      (a) => a.sceneId === sId && a.language === 'en'
                    );
                    const teAsset = studio.audioAssets.find(
                      (a) => a.sceneId === sId && a.language === 'te'
                    );
                    return (
                      <tr key={sId}>
                        <td style={{ fontWeight: 600 }}>{studio.scenes[sId].shortLabel}</td>
                        <td>
                          {enAsset ? (
                            <span className="cb-badge cb-badge-green">
                              <CheckCircle2 size={11} /> {enAsset.fileName}
                            </span>
                          ) : (
                            <span className="cb-badge cb-badge-amber">
                              <AlertCircle size={11} /> Missing EN Audio
                            </span>
                          )}
                        </td>
                        <td>
                          {teAsset ? (
                            <span className="cb-badge cb-badge-green">
                              <CheckCircle2 size={11} /> {teAsset.fileName}
                            </span>
                          ) : (
                            <span className="cb-badge cb-badge-amber">
                              <AlertCircle size={11} /> Missing TE Audio
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {studio.audioAssets.length > 0 && (
              <div className="cb-stack-sm" style={{ marginTop: 8 }}>
                <strong style={{ fontSize: 12.5 }}>Uploaded Audio Assets</strong>
                {studio.audioAssets.map((a) => (
                  <div
                    key={a.id}
                    className="cb-between"
                    style={{
                      background: '#f8fbff',
                      border: '1px solid var(--border-light)',
                      borderRadius: 8,
                      padding: '8px 10px',
                      fontSize: 12.5,
                    }}
                  >
                    <div>
                      <strong>{a.label}</strong> ({a.fileName}, {Math.round(a.sizeBytes / 1024)} KB)
                      <span className="cb-badge cb-badge-blue" style={{ marginLeft: 8 }}>
                        {a.language.toUpperCase()}
                      </span>
                    </div>
                    <div className="cb-row" style={{ gap: 6 }}>
                      <select
                        className="cb-select"
                        style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }}
                        value={a.sceneId}
                        onChange={(e) =>
                          handleReassignAudioScene(a.id, e.target.value as PilotSceneId)
                        }
                      >
                        {studio.sceneOrder.map((sId) => (
                          <option key={sId} value={sId}>
                            {studio.scenes[sId].shortLabel}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="cb-btn cb-btn-sm cb-btn-danger"
                        onClick={() => handleDeleteAudio(a.id)}
                      >
                        <Trash2 size={12} /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Teaching Refinement Notes */}
          <div className="cb-card cb-stack-sm">
            <label className="cb-label" htmlFor="live-notes">
              Post-Class Live Teaching Refinement Notes
            </label>
            <textarea
              id="live-notes"
              className="cb-textarea"
              placeholder="Record student questions, analogies that worked well in class, or Telugu phrases to refine in the next lesson version..."
              value={studio.liveTeachingNotes}
              onChange={(e) =>
                updateModule01Pilot((prev) => ({
                  ...prev,
                  studio: { ...prev.studio, liveTeachingNotes: e.target.value },
                }))
              }
            />
          </div>
        </div>
      )}

      {/* TAB 4: QUIZ / ASSESSMENT EDITOR */}
      {tab === 'quiz' && (
        <div className="cb-stack">
          <div className="cb-card cb-between">
            <div>
              <strong>Assessment Pass Mark Requirement</strong>
              <div className="cb-muted">Default pass mark is 80%.</div>
            </div>
            <div className="cb-row" style={{ gap: 8 }}>
              <input
                type="number"
                min={50}
                max={100}
                step={5}
                className="cb-input"
                style={{ width: 90 }}
                value={studio.passMarkPct}
                onChange={(e) =>
                  updateModule01Pilot((prev) => ({
                    ...prev,
                    studio: {
                      ...prev.studio,
                      passMarkPct: Math.max(50, Math.min(100, Number(e.target.value) || 80)),
                    },
                  }))
                }
              />
              <span>%</span>
            </div>
          </div>

          {/* Add New Question */}
          <div className="cb-card cb-stack-sm">
            <h3 className="cb-card-title" style={{ margin: 0 }}>
              <Plus size={16} color="#1d4ed8" /> Add New Assessment Question
            </h3>
            <div className="cb-grid-2">
              <div>
                <label className="cb-label">Question Type</label>
                <select
                  className="cb-select"
                  value={newQType}
                  onChange={(e) => setNewQType(e.target.value as PilotQuizQuestion['type'])}
                >
                  <option value="mcq">Multiple Choice</option>
                  <option value="scenario">Scenario-Based</option>
                  <option value="classification">Incident Classification</option>
                  <option value="decision">Decision Making</option>
                </select>
              </div>
              <div>
                <label className="cb-label">Topic Domain</label>
                <select
                  className="cb-select"
                  value={newQTopic}
                  onChange={(e) => setNewQTopic(e.target.value as PilotQuizQuestion['topic'])}
                >
                  <option value="Confidentiality">Confidentiality</option>
                  <option value="Integrity">Integrity</option>
                  <option value="Availability">Availability</option>
                  <option value="Security Controls & Response">Security Controls &amp; Response</option>
                </select>
              </div>
            </div>

            <div className="cb-grid-2">
              <div>
                <label className="cb-label">Question Prompt (English)</label>
                <input
                  className="cb-input"
                  value={newQPromptEn}
                  placeholder="Enter question..."
                  onChange={(e) => setNewQPromptEn(e.target.value)}
                />
              </div>
              <div>
                <label className="cb-label">Question Prompt (Telugu — optional)</label>
                <input
                  className="cb-input"
                  value={newQPromptTe}
                  placeholder="తెలుగు ప్రశ్న..."
                  onChange={(e) => setNewQPromptTe(e.target.value)}
                />
              </div>
            </div>

            <div className="cb-grid-2">
              {newQOpts.map((opt, idx) => (
                <div key={idx}>
                  <label className="cb-label">Option {idx + 1}</label>
                  <input
                    className="cb-input"
                    value={opt}
                    placeholder={`Choice ${idx + 1}`}
                    onChange={(e) => {
                      const next = [...newQOpts] as [string, string, string, string];
                      next[idx] = e.target.value;
                      setNewQOpts(next);
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="cb-grid-2">
              <div>
                <label className="cb-label">Correct Option</label>
                <select
                  className="cb-select"
                  value={newQCorrect}
                  onChange={(e) => setNewQCorrect(Number(e.target.value))}
                >
                  <option value={0}>Option 1</option>
                  <option value={1}>Option 2</option>
                  <option value={2}>Option 3</option>
                  <option value={3}>Option 4</option>
                </select>
              </div>
              <div>
                <label className="cb-label">Answer Explanation</label>
                <input
                  className="cb-input"
                  value={newQExpEn}
                  placeholder="Explain why the correct answer is right..."
                  onChange={(e) => setNewQExpEn(e.target.value)}
                />
              </div>
            </div>

            <div>
              <button
                type="button"
                className="cb-btn cb-btn-primary"
                disabled={!newQPromptEn.trim() || newQOpts.some((o) => !o.trim())}
                onClick={handleAddQuestion}
              >
                <Plus size={14} /> Add Question to Scene 8 Assessment
              </button>
            </div>
          </div>

          {/* Existing Questions List */}
          <div className="cb-card cb-stack-sm">
            <h3 className="cb-card-title" style={{ margin: 0 }}>
              Existing Assessment Questions ({studio.quizQuestions.length})
            </h3>
            {studio.quizQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="cb-between"
                style={{
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: '#f8fbff',
                  border: '1px solid var(--border-light)',
                  fontSize: 12.5,
                }}
              >
                <div>
                  <span className="cb-badge cb-badge-navy" style={{ marginRight: 6 }}>
                    Q{idx + 1}
                  </span>
                  <span className="cb-badge cb-badge-blue" style={{ marginRight: 6 }}>
                    {q.type}
                  </span>
                  <strong>{q.prompt.en}</strong>
                </div>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm cb-btn-danger"
                  disabled={studio.quizQuestions.length <= 1}
                  onClick={() => handleDeleteQuestion(q.id)}
                >
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: PUBLISH & VERSION HISTORY */}
      {tab === 'publish' && (
        <div className="cb-stack">
          <div className="cb-card cb-stack-sm">
            <h3 className="cb-card-title" style={{ margin: 0 }}>
              Save &amp; Publish New Lesson Version
            </h3>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
              All draft edits autosave locally to IndexedDB. Publishing creates an immutable
              version snapshot entry for classroom traceability.
            </p>
            <div>
              <label className="cb-label" htmlFor="publish-note">
                Version Changelog Notes
              </label>
              <input
                id="publish-note"
                className="cb-input"
                placeholder="e.g., Added Telugu audio for Scenes 1–3 and Hospital scenario..."
                value={publishNote}
                onChange={(e) => setPublishNote(e.target.value)}
              />
            </div>
            <div className="cb-row">
              <button type="button" className="cb-btn cb-btn-primary" onClick={handlePublishVersion}>
                <Save size={14} /> Publish Next Version
              </button>
              <button
                type="button"
                className="cb-btn cb-btn-blue"
                onClick={() => navigate('m01-pilot')}
              >
                <BookOpen size={14} /> Open Published Pilot as Student
              </button>
            </div>
          </div>

          <div className="cb-card cb-stack-sm">
            <h3 className="cb-card-title" style={{ margin: 0 }}>
              Published Version History ({studio.publishedVersions.length})
            </h3>
            {studio.publishedVersions.map((v, idx) => (
              <div
                key={v.version + idx}
                className="cb-between"
                style={{
                  padding: '9px 12px',
                  borderRadius: 8,
                  background: '#f8fbff',
                  border: '1px solid var(--border-light)',
                  fontSize: 12.5,
                }}
              >
                <div>
                  <span className="cb-badge cb-badge-blue" style={{ marginRight: 8 }}>
                    {v.version}
                  </span>
                  <strong>{v.notes}</strong>
                  <div className="cb-muted" style={{ marginTop: 2 }}>
                    Approach: {v.authoringApproach}
                  </div>
                </div>
                <span className="cb-muted">{new Date(v.publishedAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
