import React, { useMemo } from 'react';
import { Area, DailyPlan, Goal } from '../types';
import { CheckCircle2, Circle, Smile, Meh, Frown, CalendarClock, AlertCircle } from 'lucide-react';

interface YesterdayReviewViewProps {
  areas: Area[];
  yesterdayPlan?: DailyPlan;
  dateLabel: string;
  onToggleGoal: (areaId: string, goalId: string) => void;
  onUpdateReflection: (text: string) => void;
  onUpdateSatisfaction: (score: number) => void;
}

export const YesterdayReviewView: React.FC<YesterdayReviewViewProps> = ({
  areas,
  yesterdayPlan,
  dateLabel,
  onToggleGoal,
  onUpdateReflection,
  onUpdateSatisfaction
}) => {
  // Find all goals that were focused yesterday
  const focusedGoals = useMemo(() => {
    const focusIds = yesterdayPlan?.focusGoals || [];
    const result: { goal: Goal, area: Area }[] = [];
    
    if (focusIds.length === 0) return [];

    areas.forEach(area => {
      area.goals.forEach(goal => {
        if (focusIds.includes(goal.id)) {
          result.push({ goal, area });
        }
      });
    });
    return result;
  }, [areas, yesterdayPlan]);

  const satisfaction = yesterdayPlan?.dailySatisfaction ?? 3;

  return (
    <div className="max-w-2xl mx-auto space-y-10 pb-12">
      <header className="text-center mb-8">
        <h2 className="text-sm font-semibold text-stone-400 uppercase tracking-wider mb-2">Reviewing</h2>
        <h1 className="text-3xl font-bold text-stone-800">{dateLabel}</h1>
      </header>

      {/* Task Review */}
      <section className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm">
        <div className="flex items-center space-x-3 mb-6">
            <CheckCircle2 size={24} className="text-stone-300" />
            <h2 className="text-xl font-semibold text-stone-700">What did you get done?</h2>
        </div>
        
        {focusedGoals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 px-6 bg-stone-50 rounded-2xl border border-dashed border-stone-200 text-center">
             <AlertCircle size={24} className="text-stone-300 mb-2" />
             <p className="text-stone-600 font-medium">No planned tasks found for this date.</p>
             <p className="text-stone-400 text-sm mt-1 max-w-xs">Tasks you assign to your "Today" focus list will appear here automatically the next day.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {focusedGoals.map(({ goal, area }) => (
              <div 
                key={goal.id} 
                className={`flex items-start p-4 rounded-xl border transition-all cursor-pointer ${
                  goal.completed 
                    ? 'bg-stone-50 border-stone-200 opacity-75' 
                    : 'bg-white border-stone-200 hover:border-stone-300 hover:shadow-sm'
                }`}
                onClick={() => onToggleGoal(area.id, goal.id)}
              >
                <div className={`mt-1 mr-4 flex-shrink-0 transition-colors ${goal.completed ? 'text-stone-800' : 'text-stone-300'}`}>
                    {goal.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                </div>
                <div>
                    <div className={`text-base font-medium transition-all ${goal.completed ? 'text-stone-500 line-through' : 'text-stone-800'}`}>
                        {goal.text}
                    </div>
                    <div className="text-xs text-stone-400 mt-1">{area.name}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Satisfaction Score */}
      <section className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm text-center">
        <h2 className="text-xl font-semibold text-stone-700 mb-6">How did the day feel?</h2>
        <div className="flex justify-center items-center space-x-8">
            <button 
                onClick={() => onUpdateSatisfaction(1)}
                className={`flex flex-col items-center space-y-2 transition-all group ${satisfaction === 1 ? 'scale-110' : 'opacity-50 hover:opacity-80'}`}
            >
                <div className={`p-4 rounded-full ${satisfaction === 1 ? 'bg-rose-100 text-rose-600' : 'bg-stone-100 text-stone-400'}`}>
                    <Frown size={32} />
                </div>
                <span className="text-xs font-medium text-stone-400 group-hover:text-stone-600">Difficult</span>
            </button>

            <button 
                onClick={() => onUpdateSatisfaction(3)}
                className={`flex flex-col items-center space-y-2 transition-all group ${satisfaction === 3 ? 'scale-110' : 'opacity-50 hover:opacity-80'}`}
            >
                <div className={`p-4 rounded-full ${satisfaction === 3 ? 'bg-amber-100 text-amber-600' : 'bg-stone-100 text-stone-400'}`}>
                    <Meh size={32} />
                </div>
                <span className="text-xs font-medium text-stone-400 group-hover:text-stone-600">Okay</span>
            </button>

            <button 
                onClick={() => onUpdateSatisfaction(5)}
                className={`flex flex-col items-center space-y-2 transition-all group ${satisfaction === 5 ? 'scale-110' : 'opacity-50 hover:opacity-80'}`}
            >
                <div className={`p-4 rounded-full ${satisfaction === 5 ? 'bg-emerald-100 text-emerald-600' : 'bg-stone-100 text-stone-400'}`}>
                    <Smile size={32} />
                </div>
                <span className="text-xs font-medium text-stone-400 group-hover:text-stone-600">Great</span>
            </button>
        </div>
      </section>

      {/* Qualitative Reflection */}
      <section className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm">
        <div className="flex items-center space-x-3 mb-4">
            <CalendarClock size={24} className="text-stone-300" />
            <h2 className="text-xl font-semibold text-stone-700">Daily Closing</h2>
        </div>
        <textarea 
            value={yesterdayPlan?.dailyReflection || ''}
            onChange={(e) => onUpdateReflection(e.target.value)}
            className="w-full min-h-[120px] p-0 border-none focus:ring-0 text-stone-600 placeholder-stone-300 text-lg leading-relaxed bg-transparent resize-none"
            placeholder="In 2-3 sentences: What went well? What didn't go as planned?"
        />
      </section>
    </div>
  );
};