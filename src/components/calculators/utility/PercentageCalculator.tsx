import React, { useState, useEffect } from 'react';
import { calculatePercentageOf, calculatePercentageRatio, calculatePercentageChange } from '../../../utils/utilityCalc';
import { CalculatorCard } from '../../shared/CalculatorCard';
import { CalculatorId, HistoryItem } from '../../../types';
import { InsightAlert } from '../../shared/InsightAlert';

interface PercentageCalculatorProps {
  onAddHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  trackView: (id: CalculatorId) => void;
  trackCalculation: (id: CalculatorId) => void;
}

export const PercentageCalculator: React.FC<PercentageCalculatorProps> = ({
  onAddHistory,
  isFavorite,
  onToggleFavorite,
  trackView,
  trackCalculation,
}) => {
  // Mode 1: What is X% of Y?
  const [m1Pct, setM1Pct] = useState<number>(18);
  const [m1Val, setM1Val] = useState<number>(5000);
  // Mode 2: X is what % of Y?
  const [m2Val1, setM2Val1] = useState<number>(750);
  const [m2Val2, setM2Val2] = useState<number>(3000);
  // Mode 3: Increase/Decrease X by Y%
  const [m3Val, setM3Val] = useState<number>(1200);
  const [m3Pct, setM3Pct] = useState<number>(10);
  const [m3Mode, setM3Mode] = useState<'increase' | 'decrease'>('increase');

  useEffect(() => {
    trackView('percentage');
  }, []);

  const r1 = calculatePercentageOf(m1Pct, m1Val);
  const r2 = calculatePercentageRatio(m2Val1, m2Val2);

  const rawChange = calculatePercentageOf(m3Pct, m3Val);
  const r3 = m3Mode === 'increase' ? m3Val + rawChange : m3Val - rawChange;

  // History sync logic triggered periodically when inputs change
  useEffect(() => {
    const handler = setTimeout(() => {
      onAddHistory({
        calculatorId: 'percentage',
        calculatorName: 'Percentage Calculator',
        query: `Percentage operations (Direct, Ratio, Change)`,
        inputs: {
          'M1 (Pct of Value)': `${m1Pct}% of ${m1Val}`,
          'M2 (Ratio of Values)': `${m2Val1} is what % of ${m2Val2}`,
          'M3 (Change Value)': `${m3Mode} ${m3Val} by ${m3Pct}%`,
        },
        outputs: {
          'Result 1': r1.toLocaleString(),
          'Result 2': `${r2.toFixed(2)}%`,
          'Result 3': r3.toLocaleString(),
        },
        insights: [
          `${m1Pct}% of ₹${m1Val.toLocaleString()} is ₹${r1.toLocaleString()}.`,
          `₹${m2Val1.toLocaleString()} is ${r2.toFixed(2)}% of ₹${m2Val2.toLocaleString()}.`,
          `${m3Mode === 'increase' ? 'Increasing' : 'Decreasing'} ₹${m3Val.toLocaleString()} by ${m3Pct}% results in ₹${r3.toLocaleString()}.`,
        ],
      });
      trackCalculation('percentage');
    }, 2000);

    return () => clearTimeout(handler);
  }, [m1Pct, m1Val, m2Val1, m2Val2, m3Val, m3Pct, m3Mode]);

  const handleReset = () => {
    setM1Pct(18);
    setM1Val(5000);
    setM2Val1(750);
    setM2Val2(3000);
    setM3Val(1200);
    setM3Pct(10);
    setM3Mode('increase');
  };

  return (
    <CalculatorCard
      id="percentage"
      title="Percentage Operations Hub"
      description="Perform quick percentage calculations, ratio analyses, and markups/markdowns."
      onReset={handleReset}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Mode 1: What is X% of Y? */}
        <div className="rounded-xl border border-white/5 bg-zinc-900/20 p-5 space-y-4">
          <h3 className="text-xs uppercase font-bold tracking-wider text-indigo-400">Direct Percentage</h3>
          <p className="text-[11px] text-zinc-500">Calculate a percentage portion of a total number.</p>
          
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] text-zinc-400">Percentage (X)</label>
              <div className="relative">
                <input
                  type="number"
                  value={m1Pct}
                  onChange={(e) => setM1Pct(parseFloat(e.target.value) || 0)}
                  className="w-full rounded bg-zinc-900 border border-white/5 py-1 px-2 text-xs text-white outline-none focus:border-indigo-500 font-mono"
                />
                <span className="absolute right-2.5 top-1 text-zinc-500 text-xs">%</span>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-zinc-400">Total Value (Y)</label>
              <input
                type="number"
                value={m1Val}
                onChange={(e) => setM1Val(parseFloat(e.target.value) || 0)}
                className="w-full rounded bg-zinc-900 border border-white/5 py-1 px-2 text-xs text-white outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-white/5">
            <span className="block text-[10px] text-zinc-500">Result Amount</span>
            <span className="text-lg font-bold text-white font-mono">{r1.toLocaleString()}</span>
          </div>
        </div>

        {/* Mode 2: X is what % of Y? */}
        <div className="rounded-xl border border-white/5 bg-zinc-900/20 p-5 space-y-4">
          <h3 className="text-xs uppercase font-bold tracking-wider text-emerald-400">Ratio Percentage</h3>
          <p className="text-[11px] text-zinc-500">Determine what percentage fraction a number is of another.</p>

          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] text-zinc-400">Fraction Value (X)</label>
              <input
                type="number"
                value={m2Val1}
                onChange={(e) => setM2Val1(parseFloat(e.target.value) || 0)}
                className="w-full rounded bg-zinc-900 border border-white/5 py-1 px-2 text-xs text-white outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-zinc-400">Total Value (Y)</label>
              <input
                type="number"
                value={m2Val2}
                onChange={(e) => setM2Val2(parseFloat(e.target.value) || 0)}
                className="w-full rounded bg-zinc-900 border border-white/5 py-1 px-2 text-xs text-white outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-white/5">
            <span className="block text-[10px] text-zinc-500">Result Percentage</span>
            <span className="text-lg font-bold text-emerald-400 font-mono">{r2.toFixed(2)}%</span>
          </div>
        </div>

        {/* Mode 3: Increase/Decrease X by Y% */}
        <div className="rounded-xl border border-white/5 bg-zinc-900/20 p-5 space-y-4">
          <h3 className="text-xs uppercase font-bold tracking-wider text-violet-400">Percentage Delta</h3>
          <p className="text-[11px] text-zinc-500">Increase or decrease a starting value by a percentage.</p>

          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] text-zinc-400">Direction</label>
              <div className="grid grid-cols-2 gap-1.5 bg-zinc-950 p-0.5 rounded border border-white/5">
                <button
                  onClick={() => setM3Mode('increase')}
                  className={`py-1 text-[10px] font-bold rounded ${m3Mode === 'increase' ? 'bg-indigo-500 text-white' : 'text-zinc-500 hover:text-white'}`}
                >
                  Increase
                </button>
                <button
                  onClick={() => setM3Mode('decrease')}
                  className={`py-1 text-[10px] font-bold rounded ${m3Mode === 'decrease' ? 'bg-indigo-500 text-white' : 'text-zinc-500 hover:text-white'}`}
                >
                  Decrease
                </button>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-zinc-400">Starting Value (X)</label>
              <input
                type="number"
                value={m3Val}
                onChange={(e) => setM3Val(parseFloat(e.target.value) || 0)}
                className="w-full rounded bg-zinc-900 border border-white/5 py-1 px-2 text-xs text-white outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-zinc-400">Delta Percentage (Y)</label>
              <div className="relative">
                <input
                  type="number"
                  value={m3Pct}
                  onChange={(e) => setM3Pct(parseFloat(e.target.value) || 0)}
                  className="w-full rounded bg-zinc-900 border border-white/5 py-1 px-2 text-xs text-white outline-none focus:border-indigo-500 font-mono"
                />
                <span className="absolute right-2.5 top-1 text-zinc-500 text-xs">%</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-white/5">
            <span className="block text-[10px] text-zinc-500">Maturity Result</span>
            <span className="text-lg font-bold text-violet-400 font-mono">{r3.toLocaleString()}</span>
          </div>
        </div>

      </div>
    </CalculatorCard>
  );
};
