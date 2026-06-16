import React, { useState, useEffect } from 'react';
import { calculateWaterIntake } from '../../../utils/healthCalc';
import { CalculatorCard } from '../../shared/CalculatorCard';
import { InsightAlert } from '../../shared/InsightAlert';
import { CalculatorId, HistoryItem } from '../../../types';
import { Droplet } from 'lucide-react';

interface WaterCalculatorProps {
  onAddHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  trackView: (id: CalculatorId) => void;
  trackCalculation: (id: CalculatorId) => void;
}

export const WaterCalculator: React.FC<WaterCalculatorProps> = ({
  onAddHistory,
  isFavorite,
  onToggleFavorite,
  trackView,
  trackCalculation,
}) => {
  const [weight, setWeight] = useState<number>(70);
  const [exercise, setExercise] = useState<number>(30);

  useEffect(() => {
    trackView('water');
  }, []);

  const result = calculateWaterIntake(weight, exercise);

  useEffect(() => {
    const handler = setTimeout(() => {
      onAddHistory({
        calculatorId: 'water',
        calculatorName: 'Water Intake',
        query: `Water intake for ${weight}kg with ${exercise} mins daily exercise`,
        inputs: { Weight: `${weight} kg`, 'Exercise (Mins)': exercise },
        outputs: {
          'Target (ml)': result.targetMl,
          Glasses: result.glasses,
        },
        insights: result.insights,
      });
      trackCalculation('water');
    }, 1500);

    return () => clearTimeout(handler);
  }, [weight, exercise]);

  const handleReset = () => {
    setWeight(70);
    setExercise(30);
  };

  return (
    <CalculatorCard
      id="water"
      title="Daily Hydration Calculator"
      description="Estimate daily customized hydration requirements adjusted for exercise exertion."
      onReset={handleReset}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Panel */}
        <div className="lg:col-span-5 space-y-6">
          {/* Weight */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Your Weight</label>
              <div className="relative">
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(Math.max(5, parseInt(e.target.value) || 5))}
                  className="w-20 rounded-md bg-zinc-900 border border-white/5 py-1 px-2 text-right text-xs font-bold text-white outline-none focus:border-indigo-500"
                />
                <span className="absolute right-2 top-1.5 text-zinc-500 text-[10px]">kg</span>
              </div>
            </div>
            <input
              type="range"
              min="30"
              max="150"
              value={weight}
              onChange={(e) => setWeight(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          {/* Exercise Minutes */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Daily Exercise / Training</label>
              <div className="relative">
                <input
                  type="number"
                  value={exercise}
                  onChange={(e) => setExercise(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-20 rounded-md bg-zinc-900 border border-white/5 py-1 px-2 text-right text-xs font-bold text-white outline-none focus:border-indigo-500"
                />
                <span className="absolute right-2 top-1.5 text-zinc-500 text-[10px]">min</span>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="180"
              step="5"
              value={exercise}
              onChange={(e) => setExercise(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>0 mins</span>
              <span>180 mins</span>
            </div>
          </div>

          {/* Summary */}
          <div className="rounded-xl border border-white/5 bg-zinc-950 p-4 space-y-3 shadow-inner">
            <div className="flex justify-between items-center">
              <span className="text-xs text-zinc-400">Daily Target Volume</span>
              <span className="text-lg font-bold text-white font-mono">{(result.targetMl / 1000).toFixed(2)} Liters</span>
            </div>
            <div className="flex justify-between items-center border-t border-white/5 pt-2">
              <span className="text-xs text-zinc-400">Standard Glasses (250ml)</span>
              <span className="text-md font-bold text-cyan-400 font-mono">{result.glasses} Cups</span>
            </div>
          </div>
        </div>

        {/* Visual glass container display */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
          <div className="flex items-center justify-center py-4 rounded-xl border border-white/5 bg-zinc-900/20">
            <div className="flex flex-col items-center gap-4">
              <div className="text-[10px] uppercase font-bold text-zinc-500">Target Glasses Split</div>
              
              {/* Glasses Grid representation */}
              <div className="flex flex-wrap gap-2 max-w-[280px] justify-center">
                {Array.from({ length: Math.ceil(result.glasses) }).map((_, idx) => {
                  const fillRatio = Math.min(1, result.glasses - idx);
                  return (
                    <div 
                      key={idx} 
                      className="relative h-12 w-8 border-2 border-cyan-500/30 rounded-b-md rounded-t-sm flex items-end overflow-hidden bg-zinc-950"
                      title={`Cup ${idx + 1}: ${(fillRatio * 100).toFixed(0)}% full`}
                    >
                      {/* Water fill overlay */}
                      <div 
                        className="w-full bg-gradient-to-t from-cyan-600 to-cyan-400 transition-all duration-500" 
                        style={{ height: `${fillRatio * 100}%` }}
                      />
                      
                      {/* Floating water droplet icon */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-40 pointer-events-none">
                        <Droplet size={10} className="text-white" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <InsightAlert insights={result.insights} type="info" />
        </div>
      </div>
    </CalculatorCard>
  );
};
