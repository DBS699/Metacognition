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
    name: a.name.split(' ')[0],
    Expected: a.expectedTime,
    Actual: a.actualTime,
    color: a.color
  }));

  // Helper to map color string to hex for Recharts
  const getColorHex = (twClass: string) => {
    if (twClass.includes('rose')) return '#F43F5E';
    if (twClass.includes('blue')) return '#3B82F6';
    if (twClass.includes('green')) return '#10B981';
    if (twClass.includes('amber')) return '#F59E0B';
    if (twClass.includes('purple')) return '#8B5CF6';
    return '#78716C';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-24">
      <header className="text-center mb-12">
        <h1 className="text-3xl font-bold text-ink tracking-tight">Weekly Review</h1>
        <p className="text-subtle mt-2">Close loops, learn from reality, and celebrate wins.</p>
      </header>

      {/* Section 1: Quantitative Review (Time) */}
      <section className="bg-white rounded-3xl p-8 border border-white/50 shadow-soft backdrop-blur-sm">
        <div className="flex justify-between items-baseline mb-8">
          <h2 className="text-xl font-semibold text-ink">Time Reality Check</h2>
          <div className="flex space-x-4 text-xs font-medium uppercase tracking-wide text-subtle">
            <div className="flex items-center"><span className="w-2.5 h-2.5 bg-system-gray rounded-full mr-2"></span> Expected</div>
            <div className="flex items-center"><span className="w-2.5 h-2.5 bg-ink rounded-full mr-2"></span> Actual</div>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={6}>
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#86868b', fontSize: 12, fontWeight: 500 }}
                dy={10}
              />
              <YAxis hide />
              <Tooltip
                cursor={{ fill: 'transparent' }}
                contentStyle={{
                  borderRadius: '16px',
                  border: 'none',
                  boxShadow: '0 10px 30px -4px rgba(0,0,0,0.1)',
                  padding: '12px 16px',
                  fontFamily: 'inherit'
                }}
              />
              <Bar dataKey="Expected" fill="#F5F5F7" radius={[6, 6, 6, 6]} barSize={24} />
              <Bar dataKey="Actual" radius={[6, 6, 6, 6]} barSize={24}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={getColorHex(entry.color)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Section 2: Satisfaction Scores */}
      <section>
        <h2 className="text-xl font-semibold text-ink mb-6 px-2">Satisfaction Check-in</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {areas.map((area) => (
            <div key={area.id} className="bg-white p-6 rounded-3xl shadow-soft border border-white/50 flex flex-col justify-center transition-transform hover:scale-[1.01] duration-300">
              <div className="flex justify-between items-center mb-4">
                <span className="font-semibold text-ink">{area.name}</span>
                <span className="text-2xl font-bold text-ink">{area.satisfaction}<span className="text-subtle text-lg font-normal">/5</span></span>
              </div>

              <div className="relative h-6 flex items-center">
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={area.satisfaction}
                  onChange={(e) => onUpdateSatisfaction(area.id, parseInt(e.target.value))}
                  className="absolute w-full h-1 bg-system-gray rounded-full appearance-none cursor-pointer focus:outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-stone-100 [&::-webkit-slider-thumb]:transition-all [&::-webkit-slider-thumb]:hover:scale-110"
                />
                <div
                  className="pointer-events-none absolute left-0 h-1 bg-accent rounded-full transition-all duration-300"
                  style={{ width: `${((area.satisfaction - 1) / 4) * 100}%` }}
                ></div>
              </div>

              <div className="flex justify-between text-[10px] uppercase font-bold tracking-wider text-subtle mt-4">
                <span>Needs Focus</span>
                <span>Balanced</span>
                <span>Thriving</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Qualitative Reflection */}
      <section className="space-y-6">
        <h2 className="text-xl font-semibold text-ink px-2">Reflections</h2>

        <div className="bg-white rounded-3xl p-6 shadow-soft border border-white/50 group focus-within:ring-2 focus-within:ring-accent/10 transition-all">
          <label className="block text-xs font-bold text-subtle mb-3 uppercase tracking-wider">How was the week overall?</label>
          <textarea
            value={reflection.general}
            onChange={(e) => onUpdateReflection('general', e.target.value)}
            className="w-full min-h-[120px] border-none focus:ring-0 text-ink placeholder-subtle/40 bg-transparent text-lg resize-none leading-relaxed"
            placeholder="Write your thoughts freely here..."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-emerald-50/30 rounded-3xl p-6 border border-emerald-100/50 hover:bg-emerald-50/50 transition-colors">
            <label className="block text-xs font-bold text-emerald-600/80 mb-3 uppercase tracking-wide">What was remarkable?</label>
            <textarea
              value={reflection.remarkable}
              onChange={(e) => onUpdateReflection('remarkable', e.target.value)}
              className="w-full min-h-[120px] border-none focus:ring-0 text-ink placeholder-emerald-800/10 bg-transparent resize-none leading-relaxed"
              placeholder="Small wins, big moments..."
            />
          </div>

          <div className="bg-amber-50/30 rounded-3xl p-6 border border-amber-100/50 hover:bg-amber-50/50 transition-colors">
            <label className="block text-xs font-bold text-amber-600/80 mb-3 uppercase tracking-wide">What did you learn?</label>
            <textarea
              value={reflection.learned}
              onChange={(e) => onUpdateReflection('learned', e.target.value)}
              className="w-full min-h-[120px] border-none focus:ring-0 text-ink placeholder-amber-800/10 bg-transparent resize-none leading-relaxed"
              placeholder="About yourself, your habits, your work..."
            />
          </div>
        </div>
      </section>
    </div>
  );
};