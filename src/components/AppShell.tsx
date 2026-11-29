import React, { useState } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileSpreadsheet,
  FlaskConical,
  Home,
  Lock,
  Menu,
  MessageSquare,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Save,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Terminal,
  Unlock,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NavRoute } from '../types/app';
import { IS_PUBLIC_STUDENT_BUILD } from '../config/appMode';

interface NavDef {
  id: NavRoute;
  label: string;
  group:
    | 'Module 01: Visual Pilot'
    | 'Core Journey'
    | 'Practice & Operations'
    | 'Evaluation & Proof';
  icon: React.FC<{ size?: number }>;
  badge?: () => string | undefined;
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    saveStatus,
    storageEngine,
    metrics,
    pilotCompletion,
    m02VisualCompletion,
    instructorModeUnlocked,
    setInstructorModalOpen,
    lockInstructorMode,
    navigate,
    setMentorDrawerOpen,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsedOnPilot, setSidebarCollapsedOnPilot] = useState(true);

  const isThreePanelRoute =
    state.navigation.lastRoute === 'm01-pilot' || state.navigation.lastRoute === 'm02-visual';
  const isPilotRoute = state.navigation.lastRoute === 'm01-pilot';
  const hideDesktopSidebar = isThreePanelRoute && sidebarCollapsedOnPilot;

  const navItems: NavDef[] = [
    {
      id: 'm01-pilot',
      label: 'M01: CIA Triad Pilot',
      group: 'Module 01: Visual Pilot',
      icon: ShieldCheck,
      badge: () =>
        pilotCompletion.lessonCompleted ? 'Done' : `${pilotCompletion.overallProgressPct}%`,
    },
    ...(instructorModeUnlocked
      ? [
          {
            id: 'm01-studio' as const,
            label: 'M01: Instructor Studio',
            group: 'Module 01: Visual Pilot' as const,
            icon: Sliders,
            badge: () => state.module01Pilot.studio.currentVersion,
          },
        ]
      : []),
    { id: 'home', label: 'Home / Mission Control', group: 'Core Journey', icon: Home },
    {
      id: 'm02-visual',
      label: 'M02: Visual Experience',
      group: 'Core Journey',
      icon: ShieldCheck,
      badge: () =>
        m02VisualCompletion.completed ? 'Done' : `${m02VisualCompletion.overallProgressPct}%`,
    },
    {
      id: 'mindmap',
      label: 'Module Mindmap',
      group: 'Core Journey',
      icon: Network,
      badge: () => `${metrics.topicsExploredCount}/${metrics.totalTopicsCount}`,
    },
    { id: 'learn', label: 'Learn (7-Stage Cycle)', group: 'Core Journey', icon: BookOpen },
    {
      id: 'concepts',
      label: 'Concept Explorer',
      group: 'Core Journey',
      icon: Compass,
      badge: () => `${state.conceptsExplored.length}/8`,
    },
    {
      id: 'labs',
      label: 'Guided Labs (9)',
      group: 'Practice & Operations',
      icon: FlaskConical,
      badge: () => `${metrics.labsCompletedCount}/9`,
    },
    {
      id: 'live-labs',
      label: 'Live Lab Launch',
      group: 'Practice & Operations',
      icon: Server,
      badge: () => 'PVE',
    },
    {
      id: 'workspace',
      label: 'Recon Workspace',
      group: 'Practice & Operations',
      icon: Terminal,
      badge: () => (state.ticket.status === 'Submitted' ? 'Done' : `${state.ticket.completedTasks.length}/14`),
    },
    {
      id: 'troubleshooting',
      label: 'Troubleshooting',
      group: 'Practice & Operations',
      icon: Wrench,
      badge: () => `${metrics.troubleshootingSolvedCount}/${metrics.totalTroubleshootingCount}`,
    },
    {
      id: 'mentor',
      label: 'AI Mentor (Prototype)',
      group: 'Practice & Operations',
      icon: Bot,
    },
    {
      id: 'assessment',
      label: 'Assessment',
      group: 'Evaluation & Proof',
      icon: ClipboardCheck,
      badge: () => (state.assessment.knowledgeSubmitted ? `${metrics.knowledgeScorePct}%` : undefined),
    },
    {
      id: 'portfolio',
      label: 'Evidence Portfolio',
      group: 'Evaluation & Proof',
      icon: FileSpreadsheet,
      badge: () => `${metrics.evidenceCount}`,
    },
    {
      id: 'competency',
      label: 'Competency & Career',
      group: 'Evaluation & Proof',
      icon: Award,
      badge: () => `${metrics.verifiedCompetenciesCount}/9`,
    },
    {
      id: 'feedback',
      label: 'Classroom Feedback',
      group: 'Evaluation & Proof',
      icon: MessageSquare,
      badge: () => (state.studentFeedback.length > 0 ? `${state.studentFeedback.length}` : undefined),
    },
  ];

  const currentNav = navItems.find((n) => n.id === state.navigation.lastRoute) || navItems[0];
  const groups: NavDef['group'][] = [
    'Module 01: Visual Pilot',
    'Core Journey',
    'Practice & Operations',
    'Evaluation & Proof',
  ];

  const handleNavClick = (route: NavRoute) => {
    navigate(route);
    setMobileMenuOpen(false);
  };

  return (
    <div className="cb-shell">
      <header className="cb-topbar">
        <div className="cb-topbar-left">
          <button
            type="button"
            className="cb-menu-btn"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <div
            className="cb-brand"
            style={{ cursor: 'pointer' }}
            onClick={() => handleNavClick('home')}
          >
            <div className="cb-brand-mark">CB</div>
            <div>
              <div style={{ fontSize: 15, lineHeight: 1.15 }}>CyberBodha</div>
              <div className="cb-brand-sub">
                <span>CEH v13 AI Academy</span>
                <span>•</span>
                <span>
                  {isPilotRoute || state.navigation.lastRoute === 'm01-studio'
                    ? 'Module 01: Elements of Information Security'
                    : 'Module 02: Footprinting & Reconnaissance'}
                </span>
              </div>
            </div>
          </div>

          <span className="cb-pill-dark">{currentNav.label}</span>
          {isThreePanelRoute && (
            <button
              type="button"
              className="cb-btn cb-btn-sm cb-pilot-sidebar-toggle"
              style={{
                background: 'rgba(255,255,255,0.1)',
                borderColor: 'rgba(255,255,255,0.2)',
                color: '#e2eeff',
                padding: '3px 8px',
                fontSize: 11,
              }}
              onClick={() => setSidebarCollapsedOnPilot((v) => !v)}
              title="Toggle Academy Navigation Sidebar"
            >
              {hideDesktopSidebar ? <PanelLeftOpen size={13} /> : <PanelLeftClose size={13} />}
              {hideDesktopSidebar ? 'Academy Menu' : 'Focus 3-Panel'}
            </button>
          )}
          {!isPilotRoute &&
            state.navigation.lastRoute !== 'm01-studio' &&
            state.officialSyllabus.status === 'pending' && (
              <span className="cb-pill-red-dark" title="Official EC-Council TOC import pending">
                Official TOC: Pending Import
              </span>
            )}
        </div>

        <div className="cb-topbar-right">
          <div className="cb-progress-mini" title="Overall Module 02 interactive progress">
            <Activity size={14} color="#38bdf8" />
            <div className="cb-progress-mini-bar">
              <div
                className="cb-progress-mini-fill"
                style={{ width: `${metrics.overallCompletionPct}%` }}
              />
            </div>
            <span style={{ fontSize: 12, fontWeight: 700 }}>{metrics.overallCompletionPct}%</span>
          </div>

          <span
            className={`cb-save-chip ${saveStatus}`}
            title={`Local persistence engine: ${storageEngine}`}
          >
            {saveStatus === 'saved' ? (
              <CheckCircle2 size={12} />
            ) : saveStatus === 'saving' ? (
              <Save size={12} />
            ) : (
              <ShieldAlert size={12} />
            )}
            {saveStatus === 'saved'
              ? `Saved (${storageEngine === 'indexeddb' ? 'IDB' : 'Local'})`
              : saveStatus === 'saving'
              ? 'Saving...'
              : 'Save Error'}
          </span>

          {instructorModeUnlocked && (
            <button
              type="button"
              className="cb-btn cb-btn-sm"
              style={{
                background: 'rgba(245, 158, 11, 0.22)',
                borderColor: 'rgba(251, 191, 36, 0.5)',
                color: '#fde68a',
                padding: '3px 9px',
                fontSize: 11,
              }}
              onClick={lockInstructorMode}
              title="Lock Instructor Mode and return to Student Mode"
            >
              <Unlock size={12} /> Instructor Mode (Lock)
            </button>
          )}

          <button
            type="button"
            className="cb-btn cb-btn-sm cb-btn-blue"
            onClick={() => setMentorDrawerOpen(true)}
          >
            <Bot size={14} /> Mentor Help
          </button>
        </div>
      </header>

      <div className="cb-body">
        <aside
          className={`cb-sidebar ${mobileMenuOpen ? 'open' : ''}`}
          style={hideDesktopSidebar && !mobileMenuOpen ? { display: 'none' } : undefined}
          aria-label="Main navigation"
        >
          {groups.map((grp) => (
            <div key={grp}>
              <div className="cb-nav-group-label">{grp}</div>
              {navItems
                .filter((i) => i.group === grp)
                .map((item) => {
                  const Icon = item.icon;
                  const active = state.navigation.lastRoute === item.id;
                  const badge = item.badge?.();
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`cb-nav-item ${active ? 'active' : ''}`}
                      onClick={() => handleNavClick(item.id)}
                    >
                      <span className="cb-nav-item-left">
                        <Icon size={16} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.label}
                        </span>
                      </span>
                      {badge && (
                        <span className={`cb-nav-badge ${badge === 'Done' ? 'done' : ''}`}>
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          ))}

          <div className="cb-sidebar-footer">
            <div style={{ fontWeight: 700, color: 'var(--navy-900)', marginBottom: 3 }}>
              {state.studentIdentity.displayName || 'Classroom Learner'} ({state.studentIdentity.studentId})
            </div>
            <div>{instructorModeUnlocked ? 'Instructor Mode (Unlocked)' : 'Student Mode • Local Browser Storage'}</div>
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 2 }}>
              Authorized fictional simulation only.
            </div>
            {!IS_PUBLIC_STUDENT_BUILD && (
              <button
                type="button"
                onClick={() => setInstructorModalOpen(true)}
                style={{
                  marginTop: 6,
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  textDecoration: 'underline',
                }}
              >
                {instructorModeUnlocked ? <Unlock size={11} /> : <Lock size={11} />}
                {instructorModeUnlocked ? 'Manage Instructor Session' : 'Instructor Access'}
              </button>
            )}
          </div>
        </aside>

        <main className={`cb-main ${isThreePanelRoute ? 'cb-main-wide' : ''}`}>{children}</main>
      </div>
    </div>
  );
};
