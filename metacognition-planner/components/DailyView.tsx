import React, { useState, useMemo, useRef } from 'react';
import { Area, DailyPlan, Goal } from '../types';
import { Clock, PlusCircle, MinusCircle, ArrowRight, CheckCircle2, GripHorizontal, Calendar as CalendarIcon, Loader2, RefreshCw } from 'lucide-react';

interface DailyViewProps {
  areas: Area[];
  dailyPlan?: DailyPlan;
  onUpdateTimeline: (hour: string, val: string) => void;
  onUpdateTimelineBulk: (updates: { [key: string]: string }) => void;
  onToggleFocusGoal: (goalId: string) => void;
  onLogTime: (areaId: string, delta: number) => void;
}

const HOURS = Array.from({ length: 13 }, (_, i) => 8 + i); // 8:00 to 20:00

export const DailyView: React.FC<DailyViewProps> = ({
  areas,
  dailyPlan,
  onUpdateTimeline,
  onUpdateTimelineBulk,
  onToggleFocusGoal,
  onLogTime
}) => {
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
          <h2 className="text-sm font-semibold text-accent uppercase tracking-wider mb-1">Today</h2>
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold text-stone-800">{todayStr}</h1>
            <button 
                onClick={handleSyncCalendar}
                disabled={isSyncing || calendarSynced}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    calendarSynced 
                    ? 'bg-emerald-100 text-emerald-700' 
                    : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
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
        <div className="lg:col-span-4 bg-white rounded-2xl border border-stone-200 shadow-sm p-6 overflow-y-auto">
          <div className="flex items-center justify-between mb-6 text-stone-500">
            <div className="flex items-center space-x-2">
                <Clock size={18} />
                <h3 className="font-medium">Timeline</h3>
            </div>
            {calendarSynced && <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">GCal Active</span>}
          </div>
          <div className="space-y-4">
            {HOURS.map(hour => {
              const timeLabel = `${hour.toString().padStart(2, '0')}:00`;
              const isPreview = dragPreviewHours.includes(timeLabel);
              
              return (
                <div 
                    key={hour} 
                    className={`flex items-center group rounded-lg transition-all duration-200 border ${
                        isPreview 
                        ? 'bg-stone-100 border-stone-300 ring-1 ring-stone-300' 
                        : 'border-transparent'
                    }`}
                    onDragOver={(e) => handleDragOver(e, timeLabel)}
                    onDrop={(e) => handleDrop(e, timeLabel)}
                    // We don't use onDragLeave on the individual item to clear state immediately 
                    // because it fires when entering children, causing flicker. 
                    // We rely on handleDragOver updating the state correctly.
                >
                  <div className="w-14 text-xs font-mono text-stone-400 pt-1 pl-2 select-none">{timeLabel}</div>
                  <input
                    type="text"
                    value={dailyPlan?.timeline?.[timeLabel] || ''}
                    onChange={(e) => onUpdateTimeline(timeLabel, e.target.value)}
                    placeholder="Block time..."
                    className={`flex-1 bg-transparent border-b border-stone-100 focus:border-stone-400 focus:ring-0 text-sm py-2 px-2 transition-colors placeholder-stone-200 ${
                        isPreview ? 'bg-stone-100' : ''
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Middle Column: Focus & Tasks */}
        <div className="lg:col-span-5 flex flex-col space-y-6 overflow-y-auto pr-2">
            
            {/* Active Focus Section */}
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 min-h-[300px]">
                <h3 className="font-semibold text-stone-700 mb-4 flex items-center">
                    <CheckCircle2 size={18} className="mr-2 text-stone-400" />
                    Today's Focus
                </h3>
                
                {activeFocusItems.length === 0 ? (
                    <div className="text-center py-10 text-stone-400 border-2 border-dashed border-stone-100 rounded-xl">
                        Drag tasks here or onto the timeline to focus.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {activeFocusItems.map(({ goal, area }) => (
                            <div 
                                key={goal.id} 
                                className="flex items-start bg-stone-50 p-3 rounded-xl border border-stone-100 cursor-grab active:cursor-grabbing hover:border-stone-300 transition-colors"
                                draggable
                                onDragStart={(e) => handleDragStart(e, goal)}
                                onDragEnd={handleDragEnd}
                            >
                                <div className={`w-2 h-2 rounded-full mt-2 mr-3 flex-shrink-0 ${area.color.split(' ')[0].replace('bg-', 'bg-')}`}></div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                        <div className="text-stone-800 text-sm font-medium leading-relaxed">{goal.text}</div>
                                        {goal.estimatedTime && (
                                            <span className="text-xs font-mono text-stone-400 bg-stone-100 px-1.5 py-0.5 rounded ml-2 whitespace-nowrap">
                                                {goal.estimatedTime}h
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-xs text-stone-400 mt-1">{area.name}</div>
                                </div>
                                <button 
                                    onClick={() => onToggleFocusGoal(goal.id)}
                                    className="text-stone-300 hover:text-red-400 ml-2"
                                    title="Remove from daily focus"
                                >
                                    <MinusCircle size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Quick Time Logger */}
            <div className="bg-stone-800 text-white rounded-2xl p-6 shadow-md">
                <h3 className="font-medium mb-4 text-stone-300 text-sm uppercase tracking-wide">Log Actual Time (Hours)</h3>
                <div className="grid grid-cols-2 gap-3">
                    {areas.map(area => (
                        <div key={area.id} className="flex items-center justify-between bg-white/10 rounded-lg p-2 px-3">
                            <span className="text-xs font-medium truncate w-20">{area.name}</span>
                            <div className="flex items-center space-x-2">
                                <button 
                                    onClick={() => onLogTime(area.id, -0.5)}
                                    className="text-stone-400 hover:text-white"
                                >-</button>
                                <span className="w-8 text-center text-sm font-mono">{area.actualTime}</span>
                                <button 
                                    onClick={() => onLogTime(area.id, 0.5)}
                                    className="text-stone-400 hover:text-white"
                                >+</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>

        {/* Right Column: Available Goals (Backlog) */}
        <div className="lg:col-span-3 bg-stone-100/50 rounded-2xl border border-stone-200/50 p-4 overflow-y-auto">
            <h3 className="font-medium text-stone-500 text-sm mb-4 px-2">Weekly Goals Backlog</h3>
            <div className="space-y-2">
                {availableItems.map(({ goal, area }) => (
                    <div 
                        key={goal.id} 
                        className="group bg-white p-3 rounded-xl border border-stone-100 shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing flex items-center justify-between" 
                        draggable
                        onDragStart={(e) => handleDragStart(e, goal)}
                        onDragEnd={handleDragEnd}
                        onClick={() => onToggleFocusGoal(goal.id)}
                    >
                        <div className="flex-1">
                            <div className="text-xs text-stone-400 mb-1">{area.name}</div>
                            <div className="text-stone-700 text-sm line-clamp-2">{goal.text}</div>
                        </div>
                        <div className="flex flex-col items-end pl-2">
                            <GripHorizontal size={14} className="text-stone-300 opacity-0 group-hover:opacity-100 mb-1" />
                            {goal.estimatedTime && (
                                <span className="text-[10px] text-stone-400 font-mono bg-stone-50 px-1 rounded">{goal.estimatedTime}h</span>
                            )}
                        </div>
                    </div>
                ))}
                {availableItems.length === 0 && (
                     <div className="text-stone-400 text-xs text-center py-4">No pending goals found. Add more in Weekly Planning.</div>
                )}
            </div>
        </div>

      </div>
    </div>
  );
};