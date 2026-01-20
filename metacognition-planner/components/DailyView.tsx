import React, { useState, useMemo, useRef } from 'react';
import { Area, DailyPlan, Goal } from '../types';
import { Clock, PlusCircle, MinusCircle, ArrowRight, CheckCircle2, GripHorizontal, Calendar as CalendarIcon, Loader2, RefreshCw, Play, StopCircle, RotateCcw } from 'lucide-react';

interface DailyViewProps {
  areas: Area[];
  dailyPlan?: DailyPlan;
  onUpdateTimeline: (hour: string, val: string) => void;
  onUpdateTimelineBulk: (updates: { [key: string]: string }) => void;
  onToggleFocusGoal: (goalId: string) => void;
  onLogTime: (areaId: string, delta: number) => void;
  onResetTimeline: () => void;

  // New props
  activeSession?: { goalId: string; startTime: number };
  onStartTimer: (goalId: string) => void;
  onStopTimer: () => void;
}

const HOURS = Array.from({ length: 13 }, (_, i) => 8 + i); // 8:00 to 20:00

export const DailyView: React.FC<DailyViewProps> = ({
  areas,
  dailyPlan,
  onUpdateTimeline,
  onUpdateTimelineBulk,
  onToggleFocusGoal,

  onLogTime,
  onResetTimeline,
  activeSession,
  onStartTimer,
  onStopTimer
}) => {
  // Timer Display State (local, but derived from global start time)
  const [displaySeconds, setDisplaySeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync local display with global active session
  React.useEffect(() => {
    if (activeSession) {
      // Update immediately
      const update = () => {
        const elapsed = Math.floor((Date.now() - activeSession.startTime) / 1000);
        setDisplaySeconds(elapsed);
      };
      update();
      timerRef.current = setInterval(update, 1000);
    } else {
      setDisplaySeconds(0);
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeSession]);

  const handleStopTimer = () => {
    onStopTimer();
    // displaySeconds will reset via effect
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };
  const todayStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  // Dragging State
  const [draggedGoal, setDraggedGoal] = useState<{ id: string, text: string, estimatedTime: number } | null>(null);
  const [dragPreviewHours, setDragPreviewHours] = useState<string[]>([]);

  // Calendar State
  const [isSyncing, setIsSyncing] = useState(false);
  const [calendarSynced, setCalendarSynced] = useState(false);

  // Flatten goals for selection sidebar
  const allGoals = useMemo(() => {
    const goals: { goal: Goal, area: Area }[] = [];
    areas.forEach(area => {
      area.goals.forEach(goal => {
        if (!goal.completed) {
          goals.push({ goal, area });
        }
      });
    });
    return goals;
  }, [areas]);

  const focusedGoalIds = dailyPlan?.focusGoals || [];

  // Separate into focused and available
  const activeFocusItems = allGoals.filter(g => focusedGoalIds.includes(g.goal.id));
  const availableItems = allGoals.filter(g => !focusedGoalIds.includes(g.goal.id));

  // Calendar Sync Mock
  const handleSyncCalendar = () => {
    setIsSyncing(true);
    // Simulate API delay
    setTimeout(() => {
      const mockEvents: { [key: string]: string } = {
        "09:00": "Team Standup (GCal)",
        "12:00": "Lunch with Sarah (GCal)",
        "15:00": "Client Call (GCal)"
      };

      // Only add if slot is empty
      const updates: { [key: string]: string } = {};
      Object.entries(mockEvents).forEach(([time, event]) => {
        if (!dailyPlan?.timeline?.[time]) {
          updates[time] = event;
        }
      });

      onUpdateTimelineBulk(updates);
      setIsSyncing(false);
      setCalendarSynced(true);
    }, 1500);
  };

  // Drag Handlers
  const handleDragStart = (e: React.DragEvent, goal: Goal) => {
    const goalData = {
      id: goal.id,
      text: goal.text,
      estimatedTime: goal.estimatedTime || 1
    };
    setDraggedGoal(goalData);
    e.dataTransfer.setData('application/json', JSON.stringify(goalData));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragOver = (e: React.DragEvent, timeLabel: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';

    if (draggedGoal) {
      const startHour = parseInt(timeLabel.split(':')[0], 10);
      const slotsNeeded = Math.ceil(draggedGoal.estimatedTime);
      const preview: string[] = [];

      for (let i = 0; i < slotsNeeded; i++) {
        const h = startHour + i;
        if (h <= 20) {
          preview.push(`${h.toString().padStart(2, '0')}:00`);
        }
      }

      // Only update state if it changed to avoid render thrashing
      if (preview.join(',') !== dragPreviewHours.join(',')) {
        setDragPreviewHours(preview);
      }
    }
  };

  const handleDragLeave = () => {
    // We delay clearing to check if we entered another valid target
    // In a real app we might check relatedTarget, but simplified here
    // setDragPreviewHours([]);
  };

  const handleDrop = (e: React.DragEvent, timeLabel: string) => {
    e.preventDefault();
    setDragPreviewHours([]);
    setDraggedGoal(null);

    const data = e.dataTransfer.getData('application/json');
    if (data) {
      try {
        const { id, text, estimatedTime } = JSON.parse(data);

        // Calculate number of slots to fill based on duration
        const duration = estimatedTime || 1;
        const slotsNeeded = Math.ceil(duration);
        const startHour = parseInt(timeLabel.split(':')[0], 10);

        const newUpdates: { [key: string]: string } = {};

        for (let i = 0; i < slotsNeeded; i++) {
          const h = startHour + i;
          if (h <= 20) { // Ensure we don't go beyond 20:00
            const tLabel = `${h.toString().padStart(2, '0')}:00`;
            newUpdates[tLabel] = text;
          }
        }

        onUpdateTimelineBulk(newUpdates);

        // Auto-add to focus if not present
        if (!focusedGoalIds.includes(id)) {
          onToggleFocusGoal(id);
        }
      } catch (e) {
        console.error('Failed to parse drag data', e);
      }
    }
  };

  const handleDragEnd = () => {
    setDraggedGoal(null);
    setDragPreviewHours([]);
  };

  return (
    <div className="h-full flex flex-col">
      <header className="mb-6 flex justify-between items-end">
        <div>
          <h2 className="text-xs font-semibold text-accent uppercase tracking-wider mb-1">Today's Focus</h2>
          <div className="flex items-center gap-4">
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-bold text-ink tracking-tight">{todayStr}</h1>
              <button
                onClick={onResetTimeline}
                className="p-2 text-subtle hover:text-red-500 hover:bg-white rounded-full transition-colors shadow-sm"
                title="Clear Timeline"
              >
                <RotateCcw size={16} />
              </button>
            </div>
            <button
              onClick={handleSyncCalendar}
              disabled={isSyncing || calendarSynced}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${calendarSynced
                ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                : 'bg-white border-stone-200 text-ink hover:border-stone-300'
                }`}
            >
              {isSyncing ? (
                <Loader2 size={14} className="animate-spin" />
              ) : calendarSynced ? (
                <CheckCircle2 size={14} />
              ) : (
                <CalendarIcon size={14} />
              )}
              <span>{calendarSynced ? 'Synced' : isSyncing ? 'Syncing...' : 'Sync Calendar'}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 h-full overflow-hidden">

        {/* Left Column: Timeline (Timeblocking) */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 shadow-soft hover:shadow-lg transition-shadow duration-500 overflow-y-auto border border-white/50 relative">
          {/* Current Time Line Indicator (Mock) */}
          <div className="absolute top-[30%] left-0 right-0 h-px bg-accent/50 z-10 pointer-events-none origin-left scale-x-100 flex items-center">
            <div className="w-2 h-2 rounded-full bg-accent -ml-1"></div>
          </div>

          <div className="flex items-center justify-between mb-8 pl-1">
            <div className="flex items-center space-x-2 text-ink">
              <Clock size={16} className="text-accent" />
              <h3 className="font-semibold text-sm">Timeline</h3>
            </div>
          </div>
          <div className="space-y-2">
            {HOURS.map(hour => {
              const timeLabel = `${hour.toString().padStart(2, '0')}:00`;
              const isPreview = dragPreviewHours.includes(timeLabel);

              return (
                <div
                  key={hour}
                  className={`flex items-center group rounded-xl transition-all duration-300 ${isPreview
                    ? 'bg-accent/5 ring-1 ring-accent/30'
                    : 'hover:bg-system-gray/50'
                    }`}
                  onDragOver={(e) => handleDragOver(e, timeLabel)}
                  onDrop={(e) => handleDrop(e, timeLabel)}
                >
                  <div className="w-16 text-xs font-medium text-subtle text-right pr-4 py-3 select-none">{timeLabel}</div>
                  <input
                    type="text"
                    value={dailyPlan?.timeline?.[timeLabel] || ''}
                    onChange={(e) => onUpdateTimeline(timeLabel, e.target.value)}
                    placeholder="—"
                    className="flex-1 bg-transparent border-0 focus:ring-0 text-sm py-2 px-3 text-ink font-medium placeholder-subtle/30"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Middle Column: Focus & Tasks */}
        <div className="lg:col-span-5 flex flex-col space-y-6 overflow-y-auto pr-2 pb-10">

          {/* Active Focus Section */}
          <div className="bg-white rounded-3xl p-6 shadow-soft border border-white/50 min-h-[300px]">
            <h3 className="font-semibold text-ink mb-6 flex items-center">
              <CheckCircle2 size={18} className="mr-2 text-accent" />
              Focus Queue
            </h3>

            {activeFocusItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-subtle border-2 border-dashed border-system-gray rounded-2xl mx-4">
                <div className="mb-2 opacity-50"><ArrowRight size={24} /></div>
                <span className="text-sm">Drag tasks here to focus</span>
              </div>
            ) : (
              <div className="space-y-4">
                {activeFocusItems.map(({ goal, area }) => (
                  <div
                    key={goal.id}
                    className="group flex items-start bg-system-gray hover:bg-white hover:shadow-md hover:scale-[1.01] p-4 rounded-2xl transition-all duration-300 cursor-grab active:cursor-grabbing border border-transparent hover:border-black/5"
                    draggable
                    onDragStart={(e) => handleDragStart(e, goal)}
                    onDragEnd={handleDragEnd}
                  >
                    <div className={`w-3 h-3 rounded-full mt-1.5 mr-4 flex-shrink-0 shadow-sm ${area.color.split(' ')[0].replace('bg-', 'bg-')}`}></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <div className="text-ink text-sm font-semibold leading-relaxed">{goal.text}</div>
                        {goal.estimatedTime && (
                          <span className="text-[10px] font-mono text-subtle bg-white px-2 py-0.5 rounded-full shadow-sm">
                            {goal.estimatedTime}h
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-medium text-subtle uppercase tracking-wide">{area.name}</div>
                    </div>

                    <div className="flex items-center space-x-1 ml-4 border-l border-stone-200 pl-3">
                      {activeSession?.goalId === goal.id ? (
                        <div className="flex items-center bg-red-100 text-red-600 rounded-full px-3 py-1 space-x-2 shadow-inner">
                          <span className="font-mono text-xs font-bold w-10 text-center">{formatTimer(displaySeconds)}</span>
                          <button onClick={handleStopTimer} className="hover:text-red-800 transition-colors">
                            <StopCircle size={16} className="fill-current" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => onStartTimer(goal.id)}
                          className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-stone-300 hover:text-green-500 hover:scale-110 shadow-sm transition-all"
                          title="Start Timer"
                        >
                          <Play size={14} className="ml-0.5" />
                        </button>
                      )}

                      <button
                        onClick={() => onToggleFocusGoal(goal.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-stone-300 hover:text-red-400 hover:scale-110 shadow-sm transition-all opacity-0 group-hover:opacity-100"
                        title="Remove from daily focus"
                      >
                        <MinusCircle size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Time Logger */}
          <div className="bg-ink text-zinc-300 rounded-3xl p-6 shadow-glow">
            <h3 className="font-medium mb-4 text-white text-sm uppercase tracking-wider flex items-center">
              <Clock size={14} className="mr-2" /> Log Actual Time
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {areas.map(area => (
                <div key={area.id} className="flex items-center justify-between bg-white/5 hover:bg-white/10 transition-colors rounded-xl p-3">
                  <span className="text-xs font-medium truncate w-20 text-white/80">{area.name}</span>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => onLogTime(area.id, -0.5)}
                      className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors"
                    >-</button>
                    <span className="w-10 text-center text-sm font-mono font-bold text-white">{area.actualTime}</span>
                    <button
                      onClick={() => onLogTime(area.id, 0.5)}
                      className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors"
                    >+</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Available Goals (Backlog) */}
        <div className="lg:col-span-3 bg-white/40 backdrop-blur-md rounded-3xl p-5 border border-white/20 overflow-y-auto">
          <h3 className="font-semibold text-ink text-sm mb-4 px-2 flex items-center justify-between">
            Backlog <span className="text-xs font-normal text-subtle bg-white/50 px-2 py-0.5 rounded-full">{availableItems.length}</span>
          </h3>
          <div className="space-y-3">
            {availableItems.map(({ goal, area }) => (
              <div
                key={goal.id}
                className="group bg-white p-4 rounded-2xl shadow-sm hover:shadow-md border border-transparent hover:border-black/5 transition-all cursor-grab active:cursor-grabbing flex items-start justify-between"
                draggable
                onDragStart={(e) => handleDragStart(e, goal)}
                onDragEnd={handleDragEnd}
                onClick={() => onToggleFocusGoal(goal.id)}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-1.5 h-1.5 rounded-full ${area.color.split(' ')[0].replace('bg-', 'bg-')}`}></div>
                    <div className="text-[10px] text-subtle font-medium uppercase">{area.name}</div>
                  </div>
                  <div className="text-ink text-xs font-medium leading-snug">{goal.text}</div>
                </div>
                {goal.estimatedTime && (
                  <span className="text-[10px] text-subtle font-mono bg-system-gray px-1.5 py-0.5 rounded ml-2">{goal.estimatedTime}h</span>
                )}
              </div>
            ))}
            {availableItems.length === 0 && (
              <div className="text-subtle text-xs text-center py-8 px-4">
                All clear! Add more goals in the Planning view.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};