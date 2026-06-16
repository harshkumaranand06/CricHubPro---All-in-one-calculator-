import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { calculatorsList } from '../../utils/calculatorsList';
import { CalculatorId, AnalyticsData } from '../../types';
import { LucideIcon } from '../shared/LucideIcon';
import { Star, Flame, Clock, Award, Activity, Grid } from 'lucide-react';

interface DashboardHomeProps {
  favorites: CalculatorId[];
  onToggleFavorite: (id: CalculatorId) => void;
  analytics: AnalyticsData;
  totalCalculations: number;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  favorites,
  onToggleFavorite,
  analytics,
  totalCalculations,
}) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'all' | 'financial' | 'health' | 'utility'>('all');

  // Filter list
  const displayedCalculators = calculatorsList.filter(
    (c) => activeTab === 'all' || c.suite === activeTab
  );

  // Compute most used calculator from local storage statistics
  const getMostUsedCalculators = () => {
    let bestId: CalculatorId | null = null;
    let maxCount = 0;

    Object.entries(analytics).forEach(([key, stats]) => {
      if (stats.calculations > maxCount) {
        maxCount = stats.calculations;
        bestId = key as CalculatorId;
      }
    });

    if (!bestId) return null;
    return calculatorsList.find((c) => c.id === bestId);
  };

  const mostUsed = getMostUsedCalculators();

  const getSuiteColor = (suite: string) => {
    switch (suite) {
      case 'financial': return 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20';
      case 'health': return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20';
      case 'utility': return 'bg-violet-500/10 text-violet-300 border-violet-500/20';
      default: return 'bg-zinc-800 text-zinc-400';
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome & Time summary header */}
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-white md:text-4xl">
          Calculator <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">Workspace</span>
        </h1>
        <p className="text-sm text-zinc-400 max-w-xl">
          An intelligent calculation hub. Parse terms directly in the top formula bar or browse suite tools below.
        </p>
      </div>

      {/* Analytics widgets row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Calculations Ran */}
        <div className="rounded-xl border border-white/5 bg-zinc-900/40 p-4 flex items-center gap-4">
          <div className="rounded-lg bg-indigo-500/10 p-2.5 text-indigo-400 shrink-0">
            <Flame size={20} className="animate-pulse" />
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Total Actions</span>
            <span className="text-lg font-bold text-white font-mono">{totalCalculations} ran</span>
          </div>
        </div>

        {/* Card 2: Most Used Tool */}
        <div className="rounded-xl border border-white/5 bg-zinc-900/40 p-4 flex items-center gap-4">
          <div className="rounded-lg bg-emerald-500/10 p-2.5 text-emerald-400 shrink-0">
            <Award size={20} />
          </div>
          <div className="truncate">
            <span className="block text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Most Active Tool</span>
            <span className="text-sm font-bold text-white truncate block">
              {mostUsed ? mostUsed.name : 'No logs yet'}
            </span>
          </div>
        </div>

        {/* Card 3: Pinned Count */}
        <div className="rounded-xl border border-white/5 bg-zinc-900/40 p-4 flex items-center gap-4">
          <div className="rounded-lg bg-amber-500/10 p-2.5 text-amber-400 shrink-0">
            <Star size={20} fill={favorites.length > 0 ? 'currentColor' : 'none'} />
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Pinned Favorites</span>
            <span className="text-lg font-bold text-white font-mono">{favorites.length} active</span>
          </div>
        </div>
      </div>

      {/* Pinned shortcuts section */}
      {favorites.length > 0 && (
        <div className="space-y-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
            <Star size={10} className="text-amber-400" fill="currentColor" />
            <span>Pinned Quick Access Tools</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {favorites.map((favId) => {
              const calc = calculatorsList.find((c) => c.id === favId);
              if (!calc) return null;
              return (
                <div
                  key={calc.id}
                  onClick={() => navigate(calc.path)}
                  className="group relative flex items-center gap-3 rounded-lg border border-white/5 bg-zinc-900/30 p-3 hover:bg-zinc-900/60 hover:border-zinc-800 cursor-pointer transition-all"
                >
                  <div className={`p-1.5 rounded-lg shrink-0 ${getSuiteColor(calc.suite)}`}>
                    <LucideIcon name={calc.icon} size={14} />
                  </div>
                  <span className="text-xs font-bold text-zinc-200 group-hover:text-white truncate">
                    {calc.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tabs Filter section */}
      <div className="space-y-4">
        <div className="flex border-b border-white/5 pb-2 justify-between items-center">
          <div className="flex gap-2">
            {(['all', 'financial', 'health', 'utility'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all capitalize ${
                  activeTab === tab
                    ? 'bg-zinc-900 text-white border border-white/10 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {tab === 'all' ? 'All Workspace' : `${tab} Suite`}
              </button>
            ))}
          </div>
        </div>

        {/* Workspace grid listing */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {displayedCalculators.map((calc) => {
            const isFav = favorites.includes(calc.id);
            return (
              <div
                key={calc.id}
                onClick={() => navigate(calc.path)}
                className="group relative flex flex-col justify-between rounded-xl border border-white/5 bg-zinc-950 p-5 hover:border-zinc-800 transition-all duration-300 cursor-pointer hover:-translate-y-0.5 shadow-md shadow-black/40"
              >
                {/* Visual Glow on Hover */}
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/0 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl" />

                <div>
                  <div className="flex justify-between items-start">
                    <div className={`p-2 rounded-xl border ${getSuiteColor(calc.suite)}`}>
                      <LucideIcon name={calc.icon} size={18} />
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(calc.id);
                      }}
                      className={`p-1.5 rounded-lg border transition-all ${
                        isFav 
                          ? 'border-amber-500/20 bg-amber-500/10 text-amber-400' 
                          : 'border-transparent text-zinc-600 hover:border-white/5 hover:bg-zinc-900 hover:text-zinc-300'
                      }`}
                      title={isFav ? 'Remove Pin' : 'Pin to Dashboard'}
                    >
                      <Star size={12} fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h3 className="font-display font-bold text-white text-md mt-4 tracking-tight group-hover:text-indigo-300 transition-colors">
                    {calc.name}
                  </h3>
                  <p className="text-xs text-zinc-500 leading-relaxed mt-1.5">
                    {calc.description}
                  </p>
                </div>

                <div className="flex justify-between items-center pt-4 mt-4 border-t border-white/5 text-[10px] font-bold tracking-wider uppercase">
                  <span className={`px-1.5 py-0.5 rounded border ${getSuiteColor(calc.suite)}`}>
                    {calc.suite}
                  </span>
                  <span className="text-zinc-600 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all">
                    Launch →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
