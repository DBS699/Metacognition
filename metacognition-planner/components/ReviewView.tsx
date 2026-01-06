import React from 'react';
import { Area, WeekState } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ReviewViewProps {
  areas: Area[];
  reflection: WeekState['weeklyReflection'];
  onUpdateReflection: (field: keyof WeekState['weeklyReflection'], value: string) => void;
  onUpdateSatisfaction: (areaId: string, value: number) => void;
}

export const ReviewView: React.FC<ReviewViewProps> = ({
  areas,
  reflection,
  onUpdateReflection,
  onUpdateSatisfaction
}) => {
  
  const chartData = areas.map(a => ({
    name: a.name.split(' ')[0], // Short name
    Expected: a.expectedTime,
    Actual: a.actualTime,
    color: a.color // Pass color for custom rendering logic if needed, usually css classes, here we need hex for recharts
  }));

  // Helper to extract hex-like colors roughly from the tailwind classes for the chart
  // In a real app, define these constants in a theme object.
  const getChartColor = (index: number) => {
    const colors = ['#3b82f6', '#10b981', '#f43f5e', '#f59e0b']; // Blue, Emerald, Rose, Amber
    return colors[index % colors.length];
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-12">
      <header className="text-center mb-10">
        <h1 className="text-3xl font-bold text-stone-800">Weekly Review</h1>
        <p className="text-stone-500 mt-2">Close loops, learn from reality, and celebrate wins.</p>
      </header>

      {/* Section 1: Quantitative Review (Time) */}
      <section className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm">
        <div className="flex justify-between items-baseline mb-8">
            <h2 className="text-xl font-semibold text-stone-800">Time Reality Check</h2>
            <div className="flex space-x-4 text-sm">
                <div className="flex items-center"><span className="w-3 h-3 bg-stone-200 rounded-sm mr-2"></span> Expected</div>
                <div className="flex items-center"><span className="w-3 h-3 bg-stone-800 rounded-sm mr-2"></span> Actual</div>
            </div>
        </div>
        
        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={4}>
                    <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#78716c', fontSize: 12 }} 
                        dy={10}
                    />
                    <YAxis hide />
                    <Tooltip 
                        cursor={{ fill: 'transparent' }}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="Expected" fill="#e7e5e4" radius={[4, 4, 0, 0]} barSize={30} />
                    <Bar dataKey="Actual" radius={[4, 4, 0, 0]} barSize={30}>
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getChartColor(index)} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
      </section>

      {/* Section 2: Satisfaction Scores */}
      <section>
        <h2 className="text-xl font-semibold text-stone-800 mb-6 px-2">Satisfaction Check-in</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {areas.map((area) => (
                <div key={area.id} className="bg-white p-6 rounded-2xl border border-stone-200 flex flex-col justify-center">
                    <div className="flex justify-between items-center mb-3">
                        <span className="font-medium text-stone-700">{area.name}</span>
                        <span className="text-2xl font-bold text-stone-800">{area.satisfaction}<span className="text-stone-300 text-lg font-normal">/5</span></span>
                    </div>
                    <input 
                        type="range" 
                        min="1" 
                        max="5" 
                        step="1"
                        value={area.satisfaction}
                        onChange={(e) => onUpdateSatisfaction(area.id, parseInt(e.target.value))}
                        className="w-full accent-stone-800 cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-stone-400 mt-2 font-medium">
                        <span>Dissatisfied</span>
                        <span>Neutral</span>
                        <span>Fulfilled</span>
                    </div>
                </div>
            ))}
        </div>
      </section>

      {/* Section 3: Qualitative Reflection */}
      <section className="space-y-6">
        <h2 className="text-xl font-semibold text-stone-800 px-2">Reflections</h2>
        
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
            <label className="block text-sm font-medium text-stone-500 mb-2 uppercase tracking-wide">How was the week overall?</label>
            <textarea 
                value={reflection.general}
                onChange={(e) => onUpdateReflection('general', e.target.value)}
                className="w-full min-h-[100px] border-none focus:ring-0 text-stone-800 placeholder-stone-300 bg-transparent text-lg resize-none leading-relaxed"
                placeholder="Write your thoughts freely here..."
            />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-emerald-50/50 rounded-2xl border border-emerald-100 p-6">
                <label className="block text-sm font-medium text-emerald-600 mb-2 uppercase tracking-wide">What was remarkable?</label>
                <textarea 
                    value={reflection.remarkable}
                    onChange={(e) => onUpdateReflection('remarkable', e.target.value)}
                    className="w-full min-h-[100px] border-none focus:ring-0 text-stone-800 placeholder-emerald-800/20 bg-transparent resize-none leading-relaxed"
                    placeholder="Small wins, big moments..."
                />
            </div>
            
            <div className="bg-amber-50/50 rounded-2xl border border-amber-100 p-6">
                <label className="block text-sm font-medium text-amber-600 mb-2 uppercase tracking-wide">What did you learn?</label>
                <textarea 
                    value={reflection.learned}
                    onChange={(e) => onUpdateReflection('learned', e.target.value)}
                    className="w-full min-h-[100px] border-none focus:ring-0 text-stone-800 placeholder-amber-800/20 bg-transparent resize-none leading-relaxed"
                    placeholder="About yourself, your habits, your work..."
                />
            </div>
        </div>
      </section>
    </div>
  );
};