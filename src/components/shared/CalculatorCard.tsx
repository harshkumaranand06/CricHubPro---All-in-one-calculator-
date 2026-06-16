import React, { useState } from 'react';
import { Star, RotateCcw, Info } from 'lucide-react';
import { CalculatorId } from '../../types';

interface CalculatorCardProps {
  id: CalculatorId;
  title: string;
  description: string;
  children: React.ReactNode;
  onReset: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export const CalculatorCard: React.FC<CalculatorCardProps> = ({
  id,
  title,
  description,
  children,
  onReset,
  isFavorite,
  onToggleFavorite,
}) => {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/5 bg-zinc-950 p-6 shadow-2xl backdrop-blur-md transition-all duration-300 hover:border-zinc-800">
      {/* Dynamic Background Glow Effect */}
      <div className="absolute -right-24 -top-24 h-48 w-48 rounded-full bg-indigo-600/10 blur-[80px]" />
      
      {/* Header */}
      <div className="flex flex-col gap-2 border-b border-white/5 pb-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            {title}
          </h2>
          <p className="text-sm text-zinc-400 mt-1">{description}</p>
        </div>

        <div className="flex items-center gap-2 self-end mt-2 md:mt-0">
          {/* Info Button */}
          <button
            onClick={() => setShowInfo(!showInfo)}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-all duration-200 ${
              showInfo 
                ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400' 
                : 'border-white/5 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-white'
            }`}
            title="Calculator Information"
          >
            <Info size={16} />
          </button>

          {/* Reset Button */}
          <button
            onClick={onReset}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/5 bg-zinc-900 text-zinc-400 transition-all duration-200 hover:border-zinc-700 hover:text-white"
            title="Reset Inputs"
          >
            <RotateCcw size={16} />
          </button>

          {/* Favorite Star Button */}
          <button
            onClick={onToggleFavorite}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-all duration-200 ${
              isFavorite
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                : 'border-white/5 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-white'
            }`}
            title={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
          >
            <Star size={16} fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      {/* Info Card Drawer if active */}
      {showInfo && (
        <div className="mt-4 rounded-lg border border-indigo-500/20 bg-indigo-500/5 p-4 text-sm text-zinc-300 animate-fadeIn">
          <p className="font-medium text-white mb-1">How it works</p>
          <p>
            Enter your inputs in the fields below. The output parameters, interactive charts, and contextual insights will update in real time. Calculations are automatically saved to your local history tab.
          </p>
        </div>
      )}

      {/* Body Content */}
      <div className="mt-6">{children}</div>
    </div>
  );
};
