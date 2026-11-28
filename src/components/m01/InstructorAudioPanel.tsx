import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Headphones,
  HelpCircle,
  Languages,
  Pause,
  Play,
  Sliders,
  Sparkles,
  Upload,
  Volume2,
} from 'lucide-react';
import { loadAudioBlob } from '../../storage/audioStore';
import {
  AudioAssetMetadata,
  BilingualText,
  PilotLanguage,
  PilotLearningMode,
} from '../../types/module01Pilot';
import { FrameworkAdaptiveHint } from '../../types/academyFramework';

export interface ReusableSceneAudioInfo {
  contextKey?: string;
  shortLabel: string;
  activeSubtopicLabel?: string;
  explanation: BilingualText;
  transcript: BilingualText;
  interactionInstruction: BilingualText;
  guidedPausePrompt: BilingualText;
  adaptiveHints?: FrameworkAdaptiveHint[];
}

interface Props {
  sceneConfig: ReusableSceneAudioInfo;
  language: PilotLanguage;
  learningMode: PilotLearningMode;
  audioAsset?: AudioAssetMetadata;
  sceneInteractionComplete: boolean;
  externalPlaySignal: number;
  instructorModeUnlocked: boolean;
  onChangeLanguage: (lang: PilotLanguage) => void;
  onOpenInstructorStudio?: () => void;
}

function fmtSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const InstructorAudioPanel: React.FC<Props> = ({
  sceneConfig,
  language,
  learningMode,
  audioAsset,
  sceneInteractionComplete,
  externalPlaySignal,
  instructorModeUnlocked,
  onChangeLanguage,
  onOpenInstructorStudio,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loadingBlob, setLoadingBlob] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showTranscript, setShowTranscript] = useState(true);
  const [revealedHintCount, setRevealedHintCount] = useState(0);

  const contextResetKey = sceneConfig.contextKey || sceneConfig.shortLabel;
  useEffect(() => {
    setRevealedHintCount(0);
  }, [contextResetKey]);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);

    if (!audioAsset) {
      setAudioUrl(null);
      return;
    }

    setLoadingBlob(true);
    loadAudioBlob(audioAsset.id).then((blob) => {
      if (!active) return;
      setLoadingBlob(false);
      if (blob) {
        createdUrl = URL.createObjectURL(blob);
        setAudioUrl(createdUrl);
      } else {
        setAudioUrl(null);
      }
    });

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [audioAsset?.id]);

  useEffect(() => {
    if (externalPlaySignal > 0 && audioRef.current && audioUrl) {
      audioRef.current.play().catch(() => {
        // Autoplay may be blocked without direct gesture
      });
    }
  }, [externalPlaySignal, audioUrl]);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el || !audioUrl) return;
    if (el.paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  };

  const handleSeek = (val: number) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = val;
    setCurrentTime(val);
  };

  const handleSpeed = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) audioRef.current.playbackRate = rate;
  };

  return (
    <div className="cb-stack">
      {/* Header + Language Switcher */}
      <div className="cb-between">
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Headphones size={16} color="#1d4ed8" />
          <strong style={{ fontSize: 13.5, color: 'var(--navy-950)' }}>
            Instructor Experience
          </strong>
        </div>
        {instructorModeUnlocked && onOpenInstructorStudio && (
          <button
            type="button"
            className="cb-btn cb-btn-sm cb-btn-ghost"
            onClick={onOpenInstructorStudio}
            title="Open Instructor Studio to manage audio and content"
          >
            <Sliders size={12} /> Studio
          </button>
        )}
      </div>

      {/* Active Subtopic Context Indicator */}
      {sceneConfig.activeSubtopicLabel && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 9px',
            borderRadius: 8,
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            fontSize: 11.5,
            color: '#1e3a8a',
          }}
        >
          <Sparkles size={13} color="#1d4ed8" style={{ flexShrink: 0 }} />
          <span>
            Active Subtopic: <strong>{sceneConfig.activeSubtopicLabel}</strong>
          </span>
        </div>
      )}

      {/* English / Telugu Language Selector */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 6,
          background: '#f1f5f9',
          padding: 4,
          borderRadius: 8,
        }}
      >
        <button
          type="button"
          className={`cb-btn cb-btn-sm ${language === 'en' ? 'cb-btn-primary' : 'cb-btn-ghost'}`}
          onClick={() => onChangeLanguage('en')}
        >
          <Languages size={13} /> English
        </button>
        <button
          type="button"
          className={`cb-btn cb-btn-sm ${language === 'te' ? 'cb-btn-primary' : 'cb-btn-ghost'}`}
          onClick={() => onChangeLanguage('te')}
        >
          <Languages size={13} /> తెలుగు
        </button>
      </div>

      {/* Instructor Voice Audio Player OR Honest Missing Recording Indicator */}
      <div className="cb-audio-box cb-stack-sm">
        <div className="cb-between">
          <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--navy-900)' }}>
            <Volume2 size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Instructor Voice ({language === 'en' ? 'English' : 'Telugu'})
          </span>
          <span className={`cb-badge ${audioUrl ? 'cb-badge-green' : 'cb-badge-amber'}`}>
            {audioUrl ? 'Recorded Asset' : 'Not Uploaded'}
          </span>
        </div>

        {loadingBlob ? (
          <div className="cb-muted">Loading uploaded instructor recording...</div>
        ) : audioAsset && audioUrl ? (
          <div className="cb-stack-sm">
            <audio
              ref={audioRef}
              src={audioUrl}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => {
                setDuration(e.currentTarget.duration);
                e.currentTarget.playbackRate = playbackRate;
              }}
            />

            <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', wordBreak: 'break-word' }}>
              <strong>{audioAsset.label || audioAsset.fileName}</strong>
            </div>

            <div className="cb-row" style={{ gap: 8 }}>
              <button
                type="button"
                className="cb-btn cb-btn-sm cb-btn-blue"
                onClick={togglePlay}
              >
                {playing ? <Pause size={13} /> : <Play size={13} />}
                {playing ? 'Pause' : 'Play'}
              </button>
              <span className="cb-mono" style={{ fontSize: 11.5, color: 'var(--navy-800)' }}>
                {fmtSec(currentTime)} / {fmtSec(duration || audioAsset.durationSec || 0)}
              </span>
              <select
                aria-label="Playback speed"
                className="cb-select"
                style={{ width: 'auto', padding: '3px 6px', fontSize: 11.5 }}
                value={playbackRate}
                onChange={(e) => handleSpeed(Number(e.target.value))}
              >
                <option value={0.75}>0.75x</option>
                <option value={1}>1.0x</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
              </select>
            </div>

            <input
              type="range"
              aria-label="Audio playback progress"
              min={0}
              max={duration || 100}
              step={0.5}
              value={currentTime}
              onChange={(e) => handleSeek(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
        ) : (
          <div className="cb-audio-missing cb-stack-sm">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
              <AlertCircle size={15} color="#b45309" style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <strong>Instructor Audio Not Yet Uploaded</strong>
                <div style={{ marginTop: 2 }}>
                  No instructor-recorded{' '}
                  <strong>{language === 'en' ? 'English' : 'Telugu'}</strong> narration is linked to{' '}
                  <strong>{sceneConfig.shortLabel}</strong> yet. Primary narration uses the
                  instructor&apos;s real voice rather than synthetic replacement.
                </div>
              </div>
            </div>
            {instructorModeUnlocked && onOpenInstructorStudio && (
              <div>
                <button
                  type="button"
                  className="cb-btn cb-btn-sm"
                  onClick={onOpenInstructorStudio}
                >
                  <Upload size={12} /> Upload Recording in Studio
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Pause-and-Interact Guided Instruction */}
      <div
        className={sceneInteractionComplete ? 'cb-card-green' : 'cb-card-blue'}
        style={{ padding: '10px 12px' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 11.5,
            fontWeight: 700,
            color: sceneInteractionComplete ? '#047857' : '#1e40af',
            marginBottom: 4,
          }}
        >
          <CheckCircle2 size={14} />
          {learningMode === 'guided'
            ? sceneInteractionComplete
              ? 'INTERACTION COMPLETE — READY TO RESUME'
              : 'GUIDED MODE: PAUSE & INTERACT'
            : 'EXPLORE MODE: ACTIVITY PROMPT'}
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--text-primary)' }}>
          {learningMode === 'guided'
            ? sceneConfig.guidedPausePrompt[language]
            : sceneConfig.interactionInstruction[language]}
        </div>
      </div>

      {/* Progressive Adaptive Hints (Revealed Tier-by-Tier, Never Spoiling Immediately) */}
      {sceneConfig.adaptiveHints && sceneConfig.adaptiveHints.length > 0 && (
        <div
          style={{
            border: '1px solid #fde68a',
            borderRadius: 10,
            padding: '10px 12px',
            background: '#fffbeb',
          }}
        >
          <div className="cb-between" style={{ marginBottom: revealedHintCount > 0 ? 6 : 0 }}>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                color: '#92400e',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <HelpCircle size={13} color="#d97706" />
              {language === 'en' ? 'Adaptive Hints' : 'సూచనలు (Adaptive Hints)'} ({revealedHintCount}/
              {sceneConfig.adaptiveHints.length})
            </span>
            {revealedHintCount < sceneConfig.adaptiveHints.length ? (
              <button
                type="button"
                className="cb-btn cb-btn-sm"
                style={{ padding: '2px 8px', fontSize: 11 }}
                onClick={() => setRevealedHintCount((c) => c + 1)}
              >
                {revealedHintCount === 0
                  ? 'Reveal Hint 1'
                  : `Next Hint (Tier ${revealedHintCount + 1})`}
              </button>
            ) : (
              <button
                type="button"
                className="cb-btn cb-btn-sm cb-btn-ghost"
                style={{ padding: '2px 6px', fontSize: 10.5 }}
                onClick={() => setRevealedHintCount(0)}
              >
                Hide Hints
              </button>
            )}
          </div>

          {revealedHintCount > 0 && (
            <div className="cb-stack-sm" style={{ gap: 5 }}>
              {sceneConfig.adaptiveHints.slice(0, revealedHintCount).map((h) => (
                <div
                  key={h.tier}
                  style={{
                    fontSize: 12,
                    color: '#78350f',
                    background: '#ffffff',
                    border: '1px solid #fde68a',
                    borderRadius: 6,
                    padding: '6px 8px',
                    lineHeight: 1.45,
                  }}
                >
                  <strong>Tier {h.tier}:</strong> {h.text[language]}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Scene-Linked Explanation & Synchronized Transcript */}
      <div
        style={{
          border: '1px solid var(--border-light)',
          borderRadius: 10,
          padding: 12,
          background: '#ffffff',
        }}
      >
        <div className="cb-between" style={{ marginBottom: 6 }}>
          <strong style={{ fontSize: 12.5, color: 'var(--navy-900)', display: 'flex', alignItems: 'center', gap: 5 }}>
            <FileText size={13} color="#1d4ed8" />
            {language === 'en' ? 'Scene Explanation & Transcript' : 'దృశ్య వివరణ & ట్రాన్స్‌క్రిప్ట్'}
          </strong>
          <button
            type="button"
            className="cb-btn cb-btn-sm cb-btn-ghost"
            style={{ padding: '2px 6px', fontSize: 11 }}
            onClick={() => setShowTranscript((v) => !v)}
          >
            {showTranscript ? 'Hide' : 'Show'}
          </button>
        </div>

        {showTranscript && (
          <div className="cb-stack-sm" style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 2 }}>
                CONCEPT SUMMARY
              </div>
              <div style={{ color: 'var(--text-primary)' }}>
                {sceneConfig.explanation[language]}
              </div>
            </div>

            <div
              style={{
                borderTop: '1px solid var(--border-light)',
                paddingTop: 8,
              }}
            >
              <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 2 }}>
                INSTRUCTOR NARRATION SCRIPT
              </div>
              <div style={{ lineHeight: 1.55 }}>{sceneConfig.transcript[language]}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
