import React, { useState } from 'react';
import { Lock, ShieldAlert, Unlock, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const InstructorGateModal: React.FC = () => {
  const {
    instructorModalOpen,
    setInstructorModalOpen,
    instructorModeUnlocked,
    unlockInstructorMode,
    lockInstructorMode,
    navigate,
  } = useApp();

  const [pin, setPin] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!instructorModalOpen) return null;

  const handleClose = () => {
    setPin('');
    setConfirmed(false);
    setError(null);
    setInstructorModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmed) {
      setError('Please check the instructor authorization confirmation box first.');
      return;
    }
    const res = unlockInstructorMode(pin);
    if (!res.ok) {
      setError(res.error || 'Invalid instructor PIN.');
      return;
    }
    setPin('');
    setConfirmed(false);
    setError(null);
    setInstructorModalOpen(false);
    navigate('m01-studio');
  };

  return (
    <div
      className="cb-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Instructor Mode Access Gate"
    >
      <div className="cb-modal" style={{ maxWidth: 480 }}>
        <div className="cb-between" style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {instructorModeUnlocked ? (
              <Unlock size={18} color="#059669" />
            ) : (
              <Lock size={18} color="#1d4ed8" />
            )}
            <strong style={{ fontSize: 16, color: 'var(--navy-950)' }}>
              {instructorModeUnlocked
                ? 'Instructor Mode Active'
                : 'Instructor Studio Access Gate'}
            </strong>
          </div>
          <button
            type="button"
            className="cb-btn cb-btn-sm cb-btn-ghost"
            onClick={handleClose}
            aria-label="Close instructor modal"
          >
            <X size={16} />
          </button>
        </div>

        {instructorModeUnlocked ? (
          <div className="cb-stack">
            <div className="cb-card-green" style={{ fontSize: 13 }}>
              Instructor Mode is currently unlocked for this browser tab session.
            </div>
            <div className="cb-row" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="cb-btn cb-btn-blue"
                onClick={() => {
                  handleClose();
                  navigate('m01-studio');
                }}
              >
                Open Instructor Studio
              </button>
              <button
                type="button"
                className="cb-btn cb-btn-danger"
                onClick={() => {
                  lockInstructorMode();
                  handleClose();
                }}
              >
                <Lock size={14} /> Lock &amp; Return to Student Mode
              </button>
            </div>
          </div>
        ) : (
          <form className="cb-stack" onSubmit={handleSubmit}>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
              The academy defaults to <strong>Student Mode</strong> so learners are not distracted
              by authoring controls. Enter the session Instructor PIN and confirm authorization to
              open Instructor Studio.
            </p>

            <div>
              <label className="cb-label" htmlFor="cb-instructor-pin-input">
                Instructor Session PIN
              </label>
              <input
                id="cb-instructor-pin-input"
                type="password"
                autoComplete="off"
                className="cb-input cb-mono"
                placeholder="Enter Instructor PIN"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError(null);
                }}
                autoFocus
              />
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
                fontSize: 12.5,
                color: 'var(--navy-900)',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => {
                  setConfirmed(e.target.checked);
                  setError(null);
                }}
                style={{ marginTop: 2 }}
              />
              <span>
                I confirm I am an authorized CyberBodha instructor enabling Instructor Studio for
                this browser session.
              </span>
            </label>

            {error && (
              <div className="cb-card-alert" style={{ padding: '8px 12px', fontSize: 12.5 }}>
                {error}
              </div>
            )}

            <div
              style={{
                background: '#f8fbff',
                border: '1px solid var(--border-light)',
                borderRadius: 8,
                padding: '8px 10px',
                fontSize: 11.5,
                color: 'var(--text-muted)',
                display: 'flex',
                gap: 7,
                alignItems: 'flex-start',
              }}
            >
              <ShieldAlert size={14} color="#b45309" style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                <strong>Security Scope Notice:</strong> This is a client-side classroom session
                mode gate (not server-side authentication). Student progress remains strictly
                isolated in each learner&apos;s own browser IndexedDB.
              </span>
            </div>

            <div className="cb-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="cb-btn" onClick={handleClose}>
                Cancel (Stay in Student Mode)
              </button>
              <button
                type="submit"
                className="cb-btn cb-btn-primary"
                disabled={!pin.trim() || !confirmed}
              >
                <Unlock size={14} /> Unlock Instructor Mode
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
