import React, { useState } from 'react';
import { Area, Goal } from '../types';
import { Plus, X, GripVertical, Sparkles, Loader2, Clock, ArrowRight, BrainCircuit, ShieldAlert, Target } from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";

interface WeeklyViewProps {
  areas: Area[];
  onUpdateArea: (id: string, updates: Partial<Area>) => void;
  onAddGoal: (areaId: string, text: string, estimatedTime?: number, implementationIntention?: string, isProcessGoal?: boolean) => void;
  onDeleteGoal: (areaId: string, goalId: string) => void;
  onToggleGoal: (areaId: string, goalId: string) => void;
  apiKey?: string;
}

export const WeeklyView: React.FC<WeeklyViewProps> = ({
  areas,
  onUpdateArea,
  onAddGoal,
  onDeleteGoal,
  onToggleGoal,
  apiKey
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
            apiKey={apiKey}
          />
        ))}
      </div>
    </div>
  );
};

const AreaCard: React.FC<{
  area: Area;
  onUpdateArea: (id: string, updates: Partial<Area>) => void;
  onAddGoal: (areaId: string, text: string, estimatedTime?: number, implementationIntention?: string, isProcessGoal?: boolean) => void;
  onDeleteGoal: (areaId: string, goalId: string) => void;
  onToggleGoal: (areaId: string, goalId: string) => void;
  apiKey?: string;
}> = ({ area, onUpdateArea, onAddGoal, onDeleteGoal, onToggleGoal, apiKey }) => {
  const [newGoal, setNewGoal] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [implementationIntention, setImplementationIntention] = useState('');
  const [isEstimating, setIsEstimating] = useState(false);
  const [showScienceTools, setShowScienceTools] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<{ type: 'intrinsic' | 'process', message: string } | null>(null);

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (newGoal.trim()) {
      const time = estimatedTime ? parseFloat(estimatedTime) : undefined;
      onAddGoal(area.id, newGoal.trim(), time, implementationIntention, false); // Default isProcessGoal to false for now
      setNewGoal('');
      setEstimatedTime('');
      setImplementationIntention('');
      setAiFeedback(null);
      setShowScienceTools(false);
    }
  };

  const handleAutoEstimate = async () => {
    if (!newGoal.trim()) return;
    setIsEstimating(true);
    setAiFeedback(null);
    try {
      if (!apiKey) {
        console.warn("Missing API Key");
        alert("Please set your Gemini API Key in Settings first.");
        return;
      }
      console.log("Initializing GenAI with key length:", apiKey.length);
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const prompt = `Analyze this goal: "${newGoal}".
      1. Estimate hours (number only).
      2. Is this an outcome goal? If yes, suggest a process goal.
      3. Check if it seems extrinsic/forced.
      
      Return JSON: { "hours": number, "feedback": { "type": "process" | "intrinsic" | "ok", "message": string } }`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Clean request
      const jsonText = text.replace(/```json/g, '').replace(/```/g, '').trim();

      if (jsonText) {
        const result = JSON.parse(jsonText);
        if (result.hours) setEstimatedTime(result.hours.toString());
        if (result.feedback && result.feedback.type !== 'ok') {
          setAiFeedback(result.feedback);
          setShowScienceTools(true); // Auto-open tools if feedback
        }
      }
    } catch (error) {
      console.error("AI Analysis failed", error);
      // Fallback for simple estimation if JSON fails
    } finally {
      setIsEstimating(false);
    }
  };

  return (
    <div className="group relative bg-white rounded-3xl p-6 shadow-soft hover:shadow-lg transition-all duration-500 border border-white/50 backdrop-blur-sm">
      <div className="flex justify-between items-start mb-6">
        <div className="flex-1 mr-4">
          <input
            type="text"
            value={area.name}
            onChange={(e) => onUpdateArea(area.id, { name: e.target.value })}
            className="text-xl font-semibold bg-transparent border-none focus:ring-0 p-0 text-ink placeholder-subtle w-full transition-colors"
            placeholder="Area Name"
          />
          <div className="text-[11px] font-medium uppercase tracking-wider text-subtle mt-1 flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${area.color.replace('border-', 'bg-')}`}></div>
            Life Area
          </div>
        </div>
        <div className="flex items-center bg-system-gray rounded-full px-3 py-1" title="Total estimated hours">
          <Clock size={12} className="text-subtle mr-1.5" />
          <div className="text-sm font-semibold text-ink">
            {area.expectedTime}h
          </div>
        </div>
      </div>

      <div className="space-y-3 mb-6 min-h-[100px]">
        {area.goals.length === 0 && (
          <div className="text-subtle/60 text-sm py-8 text-center border-2 border-dashed border-stone-100 rounded-2xl">
            No goals yet.
          </div>
        )}
        {area.goals.map((goal) => (
          <div key={goal.id} className="flex items-start group/goal pl-1">
            <button
              onClick={() => onToggleGoal(area.id, goal.id)}
              className={`mt-0.5 mr-3 flex-shrink-0 w-5 h-5 rounded-full border-2 transition-all duration-300 flex items-center justify-center
                ${goal.completed
                  ? 'bg-accent border-accent scale-100'
                  : 'border-stone-300 hover:border-accent scale-95 hover:scale-100'}`}
            >
              {goal.completed && <span className="text-white text-[10px] font-bold">✓</span>}
            </button>
            <div className="flex-1 pt-0.5">
              <span className={`text-base text-ink leading-snug transition-all duration-300 ${goal.completed ? 'opacity-40' : ''}`}>
                {goal.text}
              </span>

              <div className="flex flex-wrap gap-2 mt-1.5">
                {goal.estimatedTime && (
                  <span className="inline-flex items-center text-[11px] text-subtle bg-system-gray px-2 py-0.5 rounded-full font-medium">
                    {goal.estimatedTime}h
                  </span>
                )}
                {goal.implementationIntention && (
                  <span className="inline-flex items-center text-[11px] text-accent/80 bg-accent/5 px-2 py-0.5 rounded-full font-medium">
                    <BrainCircuit size={10} className="mr-1" />
                    If/When {goal.implementationIntention}
                  </span>
                )}
              </div>
            </div>
            <button onClick={() => onDeleteGoal(area.id, goal.id)} className="opacity-0 group-hover/goal:opacity-100 text-subtle hover:text-red-500 transition-all p-1">
              <X size={16} />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleAddGoal} className="flex flex-col gap-3">
        <div className="flex items-center gap-2 bg-system-gray p-1 rounded-2xl transition-all focus-within:ring-2 focus-within:ring-accent/20 focus-within:bg-white">
          <div className="relative flex-1">
            <input
              type="text"
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              placeholder="Add a new goal..."
              className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-transparent border-none focus:ring-0 text-sm placeholder-subtle text-ink"
            />
            {newGoal.trim() && (
              <button
                type="button"
                onClick={handleAutoEstimate}
                disabled={isEstimating}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1.5 rounded-full text-subtle hover:text-accent hover:bg-accent/10 transition-colors disabled:opacity-50"
                title="AI Science Check & Estimate"
              >
                {isEstimating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              </button>
            )}
          </div>

          <div className="relative w-16 border-l border-stone-200 pl-1">
            <input
              type="number"
              step="0.5"
              value={estimatedTime}
              onChange={(e) => setEstimatedTime(e.target.value)}
              placeholder="0.5"
              className="w-full py-2.5 px-1 bg-transparent border-none focus:ring-0 text-sm text-center text-ink"
            />
            <span className="absolute right-2 top-1/2 transform -translate-y-1/2 text-subtle text-[10px] pointer-events-none">h</span>
          </div>

          <button
            type="submit"
            disabled={!newGoal.trim()}
            className="h-9 w-9 flex items-center justify-center rounded-xl bg-white text-ink shadow-sm hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all"
          >
            <Plus size={18} />
          </button>
        </div>

        {/* Science Tools Toggle */}
        <button
          type="button"
          onClick={() => setShowScienceTools(!showScienceTools)}
          className={`text-xs flex items-center justify-center py-1.5 rounded-lg transition-colors w-full ${showScienceTools ? 'text-accent bg-accent/5' : 'text-subtle hover:bg-system-gray'}`}
        >
          {showScienceTools ? (
            <>Close Science Tools</>
          ) : (
            <><BrainCircuit size={12} className="mr-1.5" /> Open Science Tools</>
          )}
        </button>

        {/* Science Tools Panel */}
        {showScienceTools && (
          <div className="bg-white p-4 rounded-2xl shadow-soft text-sm space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
            {aiFeedback && (
              <div className={`p-3 rounded-xl flex items-start ${aiFeedback.type === 'process' ? 'bg-orange-50/50 text-orange-700' : 'bg-purple-50/50 text-purple-700'}`}>
                {aiFeedback.type === 'process' ? <Target size={16} className="mt-0.5 mr-3 shrink-0" /> : <ShieldAlert size={16} className="mt-0.5 mr-3 shrink-0" />}
                <div>
                  <div className="font-semibold text-xs mb-0.5 tracking-wide uppercase opacity-90">
                    {aiFeedback.type === 'process' ? 'Process Focus' : 'Mindset Check'}
                  </div>
                  <div className="leading-relaxed opacity-90">{aiFeedback.message}</div>
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-subtle mb-2 block uppercase tracking-wider">Implementation Intention</label>
              <div className="flex items-center gap-2 bg-system-gray p-2 rounded-xl">
                <span className="text-xs font-medium text-subtle uppercase px-1">If</span>
                <input
                  type="text"
                  value={implementationIntention}
                  onChange={(e) => setImplementationIntention(e.target.value)}
                  placeholder="situation arises..."
                  className="flex-1 bg-transparent border-none text-sm p-0 focus:ring-0 placeholder-subtle/50"
                />
                <span className="text-xs font-medium text-subtle uppercase px-1">Then Start</span>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};