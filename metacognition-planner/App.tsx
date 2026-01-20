import React from 'react';
import { usePlanner } from './hooks/usePlanner';
import { Layout } from './components/Layout';
import { WeeklyView } from './components/WeeklyView';
import { DailyView } from './components/DailyView';
import { ReviewView } from './components/ReviewView';
import { InboxView } from './components/InboxView';
import { YesterdayReviewView } from './components/YesterdayReviewView';
import { SettingsView } from './components/SettingsView';

const App: React.FC = () => {
  const {
    data,
    currentView,
    setCurrentView,
    updateArea,
    addGoalToArea,
    toggleGoal,
    deleteGoal,
    addNote,
    deleteNote,
    updateReflection,
    updateDailyTimeline,
    updateDailyTimelineBulk,
    updateDailyPlan,

    resetDailyTimeline,
    toggleDailyGoal,
    logTime,
    setApiKeys,
    startTimer,
    stopTimer,
    updateAvatar,
    setAvatarGenerating
  } = usePlanner();

  const getTodayKey = () => new Date().toISOString().split('T')[0];

  const getYesterdayKey = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  };

  const getYesterdayLabel = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  const renderContent = () => {
    switch (currentView) {
      case 'weekly':
        return (
          <WeeklyView
            areas={data.areas}
            onUpdateArea={updateArea}
            onAddGoal={addGoalToArea}
            onDeleteGoal={deleteGoal}
            onToggleGoal={toggleGoal}
            apiKey={data.apiKey}
          />
        );
      case 'yesterday':
        const yesterdayKey = getYesterdayKey();
        return (
          <YesterdayReviewView
            areas={data.areas}
            yesterdayPlan={data.dailyPlans[yesterdayKey]}
            dateLabel={getYesterdayLabel()}
            onToggleGoal={toggleGoal}
            onUpdateReflection={(text) => updateDailyPlan(yesterdayKey, { dailyReflection: text })}
            onUpdateSatisfaction={(score) => updateDailyPlan(yesterdayKey, { dailySatisfaction: score })}
          />
        );
      case 'daily':
        return (
          <DailyView
            areas={data.areas}
            dailyPlan={data.dailyPlans[getTodayKey()]}
            onUpdateTimeline={updateDailyTimeline}
            onUpdateTimelineBulk={updateDailyTimelineBulk}
            onToggleFocusGoal={toggleDailyGoal}
            onLogTime={logTime}
            onResetTimeline={resetDailyTimeline}

            // Timer Props
            activeSession={data.activeSession}
            onStartTimer={startTimer}
            onStopTimer={stopTimer}
          />
        );
      case 'review':
        return (
          <ReviewView
            areas={data.areas}
            reflection={data.weeklyReflection}
            onUpdateReflection={updateReflection}
            onUpdateSatisfaction={(areaId, val) => updateArea(areaId, { satisfaction: val })}
          />
        );
      case 'inbox':
        return (
          <InboxView
            notes={data.notes}
            onAddNote={addNote}
            onDeleteNote={deleteNote}
          />
        );
      case 'settings':
        return (
          <SettingsView
            apiKey={data.apiKey || ''}
            replicateApiKey={data.replicateApiKey || ''}
            onSaveKeys={setApiKeys}
          />
        );
      default:
        return <div>View not found</div>;
    }
  };

  return (
    <Layout
      currentView={currentView}
      onNavigate={setCurrentView}
      gamification={data.gamification}
      onUpdateAvatar={updateAvatar}
      onSetAvatarGenerating={setAvatarGenerating}
      apiKey={data.apiKey}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;