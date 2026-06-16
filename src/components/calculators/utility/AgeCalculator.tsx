import React, { useState, useEffect } from 'react';
import { calculateAge } from '../../../utils/utilityCalc';
import { CalculatorCard } from '../../shared/CalculatorCard';
import { InsightAlert } from '../../shared/InsightAlert';
import { CalculatorId, HistoryItem } from '../../../types';

interface AgeCalculatorProps {
  onAddHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  trackView: (id: CalculatorId) => void;
  trackCalculation: (id: CalculatorId) => void;
}

export const AgeCalculator: React.FC<AgeCalculatorProps> = ({
  onAddHistory,
  isFavorite,
  onToggleFavorite,
  trackView,
  trackCalculation,
}) => {
  const [birthDate, setBirthDate] = useState<string>('2000-01-01');
  const [targetDate, setTargetDate] = useState<string>(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    trackView('age');
  }, []);

  const result = calculateAge(birthDate, targetDate);

  useEffect(() => {
    const handler = setTimeout(() => {
      onAddHistory({
        calculatorId: 'age',
        calculatorName: 'Age Calculator',
        query: `Age calculation for DOB ${birthDate} on target ${targetDate}`,
        inputs: { 'Birth Date (DOB)': birthDate, 'Target Date': targetDate },
        outputs: {
          'Chronological Age': `${result.years} Years, ${result.months} Months, ${result.days} Days`,
          'Next Birthday': `${result.nextBirthday.months} Months, ${result.nextBirthday.days} Days`,
          'Total Days Lived': result.stats.totalDays.toLocaleString(),
        },
        insights: result.insights,
      });
      trackCalculation('age');
    }, 1500);

    return () => clearTimeout(handler);
  }, [birthDate, targetDate]);

  const handleReset = () => {
    setBirthDate('2000-01-01');
    setTargetDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <CalculatorCard
      id="age"
      title="Chronological Age Calculator"
      description="Calculate exact age durations in years, months, and days, and countdown to your next birthday."
      onReset={handleReset}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input panel */}
        <div className="lg:col-span-5 space-y-6">
          {/* Birth Date */}
          <div className="space-y-2">
            <label className="block text-xs uppercase tracking-wider font-bold text-zinc-400">Date of Birth (DOB)</label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full rounded-lg bg-zinc-900 border border-white/5 py-2.5 px-3 text-sm font-semibold text-white outline-none focus:border-indigo-500"
            />
          </div>

          {/* Target Date */}
          <div className="space-y-2">
            <label className="block text-xs uppercase tracking-wider font-bold text-zinc-400">Age at the Date of</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full rounded-lg bg-zinc-900 border border-white/5 py-2.5 px-3 text-sm font-semibold text-white outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Output metrics breakdown */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            
            {/* Main Age breakdown display */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/5 bg-zinc-900/40 p-4 text-center">
                <span className="text-[10px] uppercase font-bold text-zinc-500">Years</span>
                <div className="text-3xl font-extrabold text-white font-display mt-1">{result.years}</div>
              </div>
              <div className="rounded-xl border border-white/5 bg-zinc-900/40 p-4 text-center">
                <span className="text-[10px] uppercase font-bold text-zinc-500">Months</span>
                <div className="text-3xl font-extrabold text-indigo-400 font-display mt-1">{result.months}</div>
              </div>
              <div className="rounded-xl border border-white/5 bg-zinc-900/40 p-4 text-center">
                <span className="text-[10px] uppercase font-bold text-zinc-500">Days</span>
                <div className="text-3xl font-extrabold text-emerald-400 font-display mt-1">{result.days}</div>
              </div>
            </div>

            {/* Lifetime stats grid */}
            <div className="rounded-xl border border-white/5 bg-zinc-900/10 p-4">
              <div className="text-[10px] uppercase font-bold text-zinc-500 mb-3 border-b border-white/5 pb-2">Aggregate Life Duration Metrics</div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="block text-zinc-500">Total Months:</span>
                  <span className="font-bold text-white font-mono">{result.stats.totalMonths.toLocaleString()}</span>
                </div>
                <div>
                  <span className="block text-zinc-500">Total Weeks:</span>
                  <span className="font-bold text-white font-mono">{result.stats.totalWeeks.toLocaleString()}</span>
                </div>
                <div>
                  <span className="block text-zinc-500">Total Days:</span>
                  <span className="font-bold text-white font-mono">{result.stats.totalDays.toLocaleString()}</span>
                </div>
                <div>
                  <span className="block text-zinc-500">Total Hours:</span>
                  <span className="font-bold text-zinc-300 font-mono">{result.stats.totalHours.toLocaleString()}</span>
                </div>
                <div className="col-span-2 md:col-span-2">
                  <span className="block text-zinc-500">Total Minutes:</span>
                  <span className="font-bold text-zinc-300 font-mono">{result.stats.totalMinutes.toLocaleString()}</span>
                </div>
              </div>
            </div>

          </div>

          <InsightAlert insights={result.insights} type="info" />
        </div>
      </div>
    </CalculatorCard>
  );
};
