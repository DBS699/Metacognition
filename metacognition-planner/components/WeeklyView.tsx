import React, { useState } from 'react';
import { Area, Goal } from '../types';
import { Plus, X, GripVertical, Sparkles, Loader2, Clock, ArrowRight } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface WeeklyViewProps {
  areas: Area[];
  onUpdateArea: (id: string, updates: Partial<Area>) => void;
  onAddGoal: (areaId: string, text: string, estimatedTime?: number) => void;
  onDeleteGoal: (areaId: string, goalId: string) => void;
  onToggleGoal: (areaId: string, goalId: string) => void;
}

export const WeeklyView: React.FC<WeeklyViewProps> = ({
  areas,
  onUpdateArea,
  onAddGoal,
  onDeleteGoal,
  onToggleGoal,
}) => {
  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-stone-800 tracking-tight">Weekly Planning</h1>
        <p className="text-stone-500 mt-1">Define your focus areas and set realistic time estimates.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {areas.map((area) => (
          <AreaCard
            key={area.id}
            area={area}
            onUpdateArea={onUpdateArea}
            onAddGoal={onAddGoal}
            onDeleteGoal={onDeleteGoal}
            onToggleGoal={onToggleGoal}
          />
        ))}
      </div>
    </div>
  );
};

const AreaCard: React.FC<{
  area: Area;
  onUpdateArea: (id: string, updates: Partial<Area>) => void;
  onAddGoal: (areaId: string, text: string, estimatedTime?: number) => void;
  onDeleteGoal: (areaId: string, goalId: string) => void;
  onToggleGoal: (areaId: string, goalId: string) => void;
}> = ({ area, onUpdateArea, onAddGoal, onDeleteGoal, onToggleGoal }) => {
  const [newGoal, setNewGoal] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [isEstimating, setIsEstimating] = useState(false);

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (newGoal.trim()) {
      const time = estimatedTime ? parseFloat(estimatedTime) : undefined;
      onAddGoal(area.id, newGoal.trim(), time);
      setNewGoal('');
      setEstimatedTime('');
    }
  };

  const handleAutoEstimate = async () => {
    if (!newGoal.trim()) return;
    setIsEstimating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Estimate the number of hours required for this task: "${newGoal}". Return ONLY a number (e.g. 0.5, 2.0).`,
      });
      const text = response.text;
      const match = text?.match(/[\d.]+/);
      if (match) {
        setEstimatedTime(match[0]);
      }
    } catch (error) {
      console.error("AI Estimation failed", error);
    } finally {
      setIsEstimating(false);
    }
  };

  return (
    <div className={`rounded-2xl border ${area.color} bg-white bg-opacity-40 p-6 shadow-sm hover:shadow-md transition-shadow`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <input
            type="text"
            value={area.name}
            onChange={(e) => onUpdateArea(area.id, { name: e.target.value })}
            className="font-bold text-xl bg-transparent border-none focus:ring-0 p-0 text-stone-800 placeholder-stone-400 w-full"
            placeholder="Area Name"
          />
          <div className="text-xs font-medium uppercase tracking-wide opacity-60 mt-1">Life Area</div>
        </div>
        <div className="flex items-center bg-white rounded-lg px-3 py-1 border border-stone-100 shadow-sm" title="Total estimated hours based on goals">
            <span className="text-xs text-stone-400 mr-2 font-medium">EST. HOURS</span>
            <div className="w-12 text-right font-bold text-stone-800 text-lg">
                {area.expectedTime}
            </div>
        </div>
      </div>

      <div className="space-y-3 mb-4 min-h-[120px]">
        {area.goals.length === 0 && (
            <div className="text-stone-400 italic text-sm py-4 text-center">No goals set for this week yet.</div>
        )}
        {area.goals.map((goal) => (
          <div key={goal.id} className="flex items-start group">
            <button onClick={() => onToggleGoal(area.id, goal.id)} className={`mt-1 mr-3 flex-shrink-0 w-4 h-4 rounded border ${goal.completed ? 'bg-stone-800 border-stone-800' : 'border-stone-400'} flex items-center justify-center transition-colors`}>
                {goal.completed && <span className="text-white text-xs">✓</span>}
            </button>
            <div className="flex-1">
                <span className={`text-stone-700 leading-relaxed ${goal.completed ? 'line-through text-stone-400' : ''}`}>{goal.text}</span>
                {goal.estimatedTime && (
                    <span className="ml-2 inline-flex items-center text-[10px] text-stone-400 bg-stone-100 px-1.5 py-0.5 rounded-md font-medium">
                        <Clock size={10} className="mr-1" />
                        {goal.estimatedTime}h
                    </span>
                )}
            </div>
            <button onClick={() => onDeleteGoal(area.id, goal.id)} className="opacity-0 group-hover:opacity-100 text-stone-400 hover:text-red-500 transition-opacity ml-2">
                <X size={14} />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleAddGoal} className="flex items-center gap-2">
        <div className="relative flex-1">
            <Plus size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400" />
            <input
            type="text"
            value={newGoal}
            onChange={(e) => setNewGoal(e.target.value)}
            placeholder="Add a goal..."
            className="w-full pl-9 pr-8 py-2 rounded-xl bg-white/50 border border-stone-200 focus:bg-white focus:border-stone-400 focus:ring-0 text-sm transition-all"
            />
             {newGoal.trim() && (
                <button
                    type="button"
                    onClick={handleAutoEstimate}
                    disabled={isEstimating}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-stone-400 hover:text-accent transition-colors disabled:opacity-50"
                    title="Auto-estimate time"
                >
                    {isEstimating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                </button>
            )}
        </div>
        <div className="relative w-16">
            <input 
                type="number" 
                step="0.5"
                value={estimatedTime}
                onChange={(e) => setEstimatedTime(e.target.value)}
                placeholder="Time"
                className="w-full py-2 px-1 rounded-xl bg-white/50 border border-stone-200 focus:bg-white focus:border-stone-400 focus:ring-0 text-sm text-center"
            />
            <span className="absolute right-1 top-1/2 transform -translate-y-1/2 text-stone-400 text-[10px] pointer-events-none">h</span>
        </div>
        <button
            type="submit"
            disabled={!newGoal.trim()}
            className="h-9 w-9 flex items-center justify-center rounded-xl bg-stone-800 text-white hover:bg-stone-700 disabled:opacity-25 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
            <Plus size={18} />
        </button>
      </form>
    </div>
  );
};