import React from 'react';
import { Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const InstructorStudioView: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="cb-stack">
      <div
        className="cb-card cb-stack"
        style={{ maxWidth: 620, margin: '24px auto', borderTop: '4px solid var(--navy-800)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Lock size={20} color="#1d4ed8" />
          <h1 style={{ margin: 0, fontSize: 18, color: 'var(--navy-950)' }}>
            Student Academy Build — Authoring Tools Unavailable
          </h1>
        </div>
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
          This public preview build includes student learning workspaces only.
        </p>
        <div>
          <button
            type="button"
            className="cb-btn cb-btn-primary"
            onClick={() => navigate('m01-pilot')}
          >
            Return to Student Learning Workspace
          </button>
        </div>
      </div>
    </div>
  );
};
