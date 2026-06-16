import React, { useState, useEffect } from 'react';
import { calculateBMI } from '../../../utils/healthCalc';
import { CalculatorCard } from '../../shared/CalculatorCard';
import { InsightAlert } from '../../shared/InsightAlert';
import { CalculatorId, HistoryItem } from '../../../types';

interface BMICalculatorProps {
  onAddHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  trackView: (id: CalculatorId) => void;
  trackCalculation: (id: CalculatorId) => void;
}

export const BMICalculator: React.FC<BMICalculatorProps> = ({
  onAddHistory,
  isFavorite,
  onToggleFavorite,
  trackView,
  trackCalculation,
}) => {
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');
  const [weightKg, setWeightKg] = useState<number>(70);
  const [heightCm, setHeightCm] = useState<number>(175);
  const [weightLbs, setWeightLbs] = useState<number>(154);
  const [heightIn, setHeightIn] = useState<number>(69);

  useEffect(() => {
    trackView('bmi');
  }, []);

  const weight = unitSystem === 'metric' ? weightKg : weightLbs * 0.45359237;
  const height = unitSystem === 'metric' ? heightCm : heightIn * 2.54;

  const result = calculateBMI(weight, height);

  useEffect(() => {
    const handler = setTimeout(() => {
      onAddHistory({
        calculatorId: 'bmi',
        calculatorName: 'BMI Calculator',
        query: `BMI for ${unitSystem === 'metric' ? `${weightKg}kg, ${heightCm}cm` : `${weightLbs}lbs, ${heightIn}in`}`,
        inputs: {
          Weight: unitSystem === 'metric' ? `${weightKg} kg` : `${weightLbs} lbs`,
          Height: unitSystem === 'metric' ? `${heightCm} cm` : `${heightIn} in`,
        },
        outputs: {
          'BMI Index': result.bmi.toFixed(2),
          Category: result.category,
          'Healthy Weight Range': `${result.healthyRange.min} - ${result.healthyRange.max} kg`,
        },
        insights: result.insights,
      });
      trackCalculation('bmi');
    }, 1500);

    return () => clearTimeout(handler);
  }, [weightKg, heightCm, weightLbs, heightIn, unitSystem]);

  const handleReset = () => {
    setWeightKg(70);
    setHeightCm(175);
    setWeightLbs(154);
    setHeightIn(69);
    setUnitSystem('metric');
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Underweight': return 'text-cyan-400 border-cyan-500/20 bg-cyan-500/5';
      case 'Normal': return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5';
      case 'Overweight': return 'text-amber-400 border-amber-500/20 bg-amber-500/5';
      case 'Obese': return 'text-rose-400 border-rose-500/20 bg-rose-500/5';
      default: return 'text-zinc-400';
    }
  };

  // Convert BMI value to percentage for visual slider (15 to 35 range)
  const getBmiPercent = () => {
    const min = 15;
    const max = 35;
    const percentage = ((result.bmi - min) / (max - min)) * 100;
    return Math.min(100, Math.max(0, percentage));
  };

  return (
    <CalculatorCard
      id="bmi"
      title="BMI Health Index"
      description="Assess weight classifications and calculate targets to maintain normal BMI ratios."
      onReset={handleReset}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input panel */}
        <div className="lg:col-span-5 space-y-6">
          {/* Unit Toggle */}
          <div className="space-y-2">
            <label className="block text-xs uppercase tracking-wider font-bold text-zinc-400">Measurement Units</label>
            <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1 rounded-lg border border-white/5">
              <button
                type="button"
                onClick={() => setUnitSystem('metric')}
                className={`py-1.5 text-xs font-semibold rounded-md transition-all ${
                  unitSystem === 'metric' 
                    ? 'bg-indigo-500 text-white shadow-md shadow-indigo-950/40' 
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Metric (kg / cm)
              </button>
              <button
                type="button"
                onClick={() => setUnitSystem('imperial')}
                className={`py-1.5 text-xs font-semibold rounded-md transition-all ${
                  unitSystem === 'imperial' 
                    ? 'bg-indigo-500 text-white shadow-md shadow-indigo-950/40' 
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Imperial (lbs / in)
              </button>
            </div>
          </div>

          {/* Metric inputs */}
          {unitSystem === 'metric' ? (
            <>
              {/* Weight Metric */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Weight</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={weightKg}
                      onChange={(e) => setWeightKg(Math.max(10, parseInt(e.target.value) || 10))}
                      className="w-20 rounded-md bg-zinc-900 border border-white/5 py-1 px-2 text-right text-xs font-bold text-white outline-none focus:border-indigo-500"
                    />
                    <span className="absolute right-2 top-1.5 text-zinc-500 text-[10px]">kg</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="30"
                  max="150"
                  value={weightKg}
                  onChange={(e) => setWeightKg(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              {/* Height Metric */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Height</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={heightCm}
                      onChange={(e) => setHeightCm(Math.max(50, parseInt(e.target.value) || 50))}
                      className="w-20 rounded-md bg-zinc-900 border border-white/5 py-1 px-2 text-right text-xs font-bold text-white outline-none focus:border-indigo-500"
                    />
                    <span className="absolute right-2 top-1.5 text-zinc-500 text-[10px]">cm</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="100"
                  max="220"
                  value={heightCm}
                  onChange={(e) => setHeightCm(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>
            </>
          ) : (
            <>
              {/* Weight Imperial */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Weight</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={weightLbs}
                      onChange={(e) => setWeightLbs(Math.max(20, parseInt(e.target.value) || 20))}
                      className="w-20 rounded-md bg-zinc-900 border border-white/5 py-1 px-2 text-right text-xs font-bold text-white outline-none focus:border-indigo-500"
                    />
                    <span className="absolute right-2 top-1.5 text-zinc-500 text-[10px]">lbs</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="60"
                  max="330"
                  value={weightLbs}
                  onChange={(e) => setWeightLbs(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              {/* Height Imperial */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Height</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={heightIn}
                      onChange={(e) => setHeightIn(Math.max(20, parseInt(e.target.value) || 20))}
                      className="w-20 rounded-md bg-zinc-900 border border-white/5 py-1 px-2 text-right text-xs font-bold text-white outline-none focus:border-indigo-500"
                    />
                    <span className="absolute right-2 top-1.5 text-zinc-500 text-[10px]">in</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="36"
                  max="86"
                  value={heightIn}
                  onChange={(e) => setHeightIn(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>
            </>
          )}
        </div>

        {/* Output and visual gauge */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            
            {/* Visual Gauge */}
            <div className="md:col-span-7 space-y-3 rounded-xl border border-white/5 bg-zinc-900/10 p-4">
              <div className="text-[10px] uppercase font-bold text-zinc-500">Weight Classification Range</div>
              
              {/* Colored Segment Bar */}
              <div className="relative h-4 w-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 via-amber-400 to-rose-500 mt-6 mb-2">
                {/* Pointer indicator */}
                <div 
                  className="absolute -top-2 h-8 w-1 bg-white border border-black shadow-md transition-all duration-300"
                  style={{ left: `${getBmiPercent()}%` }}
                >
                  <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 rounded bg-zinc-900 text-white font-mono text-[9px] font-bold py-0.5 px-1 whitespace-nowrap border border-white/20">
                    {result.bmi}
                  </div>
                </div>
              </div>

              {/* Labels */}
              <div className="flex justify-between text-[8px] text-zinc-500 font-bold uppercase tracking-wider">
                <span>&lt;18.5 (Thin)</span>
                <span>18.5-25 (Healthy)</span>
                <span>25-30 (Over)</span>
                <span>30+ (Obese)</span>
              </div>
            </div>

            {/* Score display */}
            <div className={`md:col-span-5 border rounded-xl p-4 text-center ${getCategoryColor(result.category)}`}>
              <div className="text-[10px] uppercase font-bold tracking-wider opacity-60">Your Health Rating</div>
              <div className="text-3xl font-extrabold font-display mt-2">{result.bmi}</div>
              <div className="text-xs font-bold uppercase mt-1 tracking-widest">{result.category}</div>
            </div>

          </div>

          <InsightAlert insights={result.insights} type={result.category === 'Normal' ? 'success' : result.category === 'Underweight' ? 'info' : 'warning'} />
        </div>
      </div>
    </CalculatorCard>
  );
};
