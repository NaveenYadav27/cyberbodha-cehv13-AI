import React from 'react';
import { Bot } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { MissionControlView } from './views/MissionControlView';
import { MindmapView } from './views/MindmapView';
import { LearnView } from './views/LearnView';
import { ConceptExplorerView } from './views/ConceptExplorerView';
import { GuidedLabsView } from './views/GuidedLabsView';
import { LiveLabLaunchView } from './views/LiveLabLaunchView';
import { ReconWorkspaceView } from './views/ReconWorkspaceView';
import { TroubleshootingView } from './views/TroubleshootingView';
import { MentorDrawer, MentorView } from './views/MentorView';
import { AssessmentView } from './views/AssessmentView';
import { PortfolioReportView } from './views/PortfolioReportView';
import { CompetencyCareerView } from './views/CompetencyCareerView';
import { FeedbackView } from './views/FeedbackView';
import { Module01PilotView } from './views/Module01PilotView';
import { Module02VisualView } from './views/Module02VisualView';
import { InstructorStudioView } from './views/InstructorStudioView';
import { InstructorGateModal } from './components/InstructorGateModal';

const ActiveRouteRenderer: React.FC = () => {
  const { state, setMentorDrawerOpen } = useApp();
  const route = state.navigation.lastRoute;

  return (
    <>
      <AppShell>
        {route === 'home' && <MissionControlView />}
        {route === 'm01-pilot' && <Module01PilotView />}
        {route === 'm01-studio' && <InstructorStudioView />}
        {route === 'm02-visual' && <Module02VisualView />}
        {route === 'mindmap' && <MindmapView />}
        {route === 'learn' && <LearnView />}
        {route === 'concepts' && <ConceptExplorerView />}
        {route === 'labs' && <GuidedLabsView />}
        {route === 'live-labs' && <LiveLabLaunchView />}
        {route === 'workspace' && <ReconWorkspaceView />}
        {route === 'troubleshooting' && <TroubleshootingView />}
        {route === 'mentor' && <MentorView />}
        {route === 'assessment' && <AssessmentView />}
        {route === 'portfolio' && <PortfolioReportView />}
        {route === 'competency' && <CompetencyCareerView />}
        {route === 'feedback' && <FeedbackView />}
      </AppShell>

      {route !== 'mentor' && (
        <button
          type="button"
          className="cb-mentor-fab"
          onClick={() => setMentorDrawerOpen(true)}
          aria-label="Open contextual mentor prototype"
        >
          <Bot size={16} /> Guided Mentor
        </button>
      )}
      <MentorDrawer />
      <InstructorGateModal />
    </>
  );
};

export const App: React.FC = () => (
  <AppProvider>
    <ActiveRouteRenderer />
  </AppProvider>
);

export default App;
