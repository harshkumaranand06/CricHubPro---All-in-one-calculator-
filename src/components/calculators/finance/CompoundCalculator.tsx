import React, { useState, useEffect } from 'react';
import { calculateCompoundInterest } from '../../../utils/financeCalc';
import { CalculatorCard } from '../../shared/CalculatorCard';
import { InsightAlert } from '../../shared/InsightAlert';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { CalculatorId, HistoryItem } from '../../../types';

interface CompoundCalculatorProps {
  onAddHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  trackView: (id: CalculatorId) => void;
  trackCalculation: (id: CalculatorId) => void;
}

export const CompoundCalculator: React.FC<CompoundCalculatorProps> = ({
  onAddHistory,
  isFavorite,
  onToggleFavorite,
  trackView,
  trackCalculation,
}) => {
  const [principal, setPrincipal] = useState<number>(100000); // 1 Lakh
  const [rate, setRate] = useState<number>(7.1); // PPF rate
  const [tenure, setTenure] = useState<number>(10);
  const [frequency, setFrequency] = useState<number>(1); // default yearly

  useEffect(() => {
    trackView('compound');
  }, []);

  const result = calculateCompoundInterest(principal, rate, tenure, frequency);

  useEffect(() => {
    const handler = setTimeout(() => {
      const freqLabel = frequency === 12 ? 'Monthly' : frequency === 4 ? 'Quarterly' : frequency === 2 ? 'Half-Yearly' : 'Yearly';
      onAddHistory({
        calculatorId: 'compound',
        calculatorName: 'Compound Interest',
        query: `₹${principal.toLocaleString('en-IN')} compounded ${freqLabel} @ ${rate}% for ${tenure} yrs`,
        inputs: { Principal: principal, 'Rate (%)': rate, 'Tenure (Yrs)': tenure, Frequency: freqLabel },
        outputs: {
          'Principal Amount': `₹${principal.toLocaleString('en-IN')}`,
          'Interest Earned': `₹${Math.round(result.interestEarned).toLocaleString('en-IN')}`,
          'Maturity Value': `₹${Math.round(result.futureValue).toLocaleString('en-IN')}`,
        },
        insights: result.insights,
      });
      trackCalculation('compound');
    }, 1500);

    return () => clearTimeout(handler);
  }, [principal, rate, tenure, frequency]);

  const handleReset = () => {
    setPrincipal(100000);
    setRate(7.1);
    setTenure(10);
    setFrequency(1);
  };

  const frequencies = [
    { label: 'Yearly', val: 1 },
    { label: 'Half-Yearly', val: 2 },
    { label: 'Quarterly', val: 4 },
    { label: 'Monthly', val: 12 },
  ];

  return (
    <CalculatorCard
      id="compound"
      title="Compound Interest Calculator"
      description="Estimate deposit maturities and compare compounding intervals (yearly, quarterly, monthly) to optimize returns."
      onReset={handleReset}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Panel */}
        <div className="lg:col-span-5 space-y-6">
          {/* Initial Deposit */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Initial Deposit (Principal)</label>
              <div className="relative">
                <span className="absolute left-2.5 top-1.5 text-zinc-500 text-xs">₹</span>
                <input
                  type="number"
                  value={principal}
                  onChange={(e) => setPrincipal(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-32 rounded-md bg-zinc-900 border border-white/5 py-1 pl-6 pr-2 text-right text-xs font-bold text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>
            <input
              type="range"
              min="5000"
              max="5000000"
              step="5000"
              value={principal}
              onChange={(e) => setPrincipal(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>₹5k</span>
              <span>₹50 Lakhs</span>
            </div>
          </div>

          {/* Interest Rate */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Annual Interest Rate</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  value={rate}
                  onChange={(e) => setRate(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-20 rounded-md bg-zinc-900 border border-white/5 py-1 px-2 text-right text-xs font-bold text-white outline-none focus:border-indigo-500"
                />
                <span className="absolute right-2.5 top-1.5 text-zinc-500 text-xs">%</span>
              </div>
            </div>
            <input
              type="range"
              min="1"
              max="20"
              step="0.1"
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>1%</span>
              <span>20%</span>
            </div>
          </div>

          {/* Tenure */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Tenure (Years)</label>
              <div className="relative">
                <input
                  type="number"
                  value={tenure}
                  onChange={(e) => setTenure(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-20 rounded-md bg-zinc-900 border border-white/5 py-1 px-2 text-right text-xs font-bold text-white outline-none focus:border-indigo-500"
                />
                <span className="absolute right-2.5 top-1.5 text-zinc-500 text-xs">Yrs</span>
              </div>
            </div>
            <input
              type="range"
              min="1"
              max="30"
              step="1"
              value={tenure}
              onChange={(e) => setTenure(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>1 Yr</span>
              <span>30 Yrs</span>
            </div>
          </div>

          {/* Compounding frequency */}
          <div className="space-y-2">
            <label className="block text-xs uppercase tracking-wider font-bold text-zinc-400">Compounding Frequency</label>
            <div className="grid grid-cols-4 gap-1.5">
              {frequencies.map((freq) => (
                <button
                  type="button"
                  key={freq.val}
                  onClick={() => setFrequency(freq.val)}
                  className={`py-2 text-[10px] font-bold rounded-lg border transition-all ${
                    frequency === freq.val
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400'
                      : 'border-white/5 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-white'
                  }`}
                >
                  {freq.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Output and Visualizations Panel */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            {/* Summary details */}
            <div className="md:col-span-5 space-y-3 rounded-xl border border-white/5 bg-zinc-900/10 p-4 shadow-inner">
              <div className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 border-b border-white/5 pb-2">Maturity Summary</div>
              
              <div className="flex justify-between items-center text-xs py-1">
                <span className="text-zinc-400">Principal Deposit</span>
                <span className="font-semibold text-white font-mono">₹{principal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center text-xs border-b border-white/5 pb-2 py-1">
                <span className="text-zinc-400">Estimated Interest</span>
                <span className="font-semibold text-emerald-400 font-mono">₹{Math.round(result.interestEarned).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center text-sm pt-2 font-bold">
                <span className="text-white">Total Maturity</span>
                <span className="text-indigo-400 font-mono">₹{Math.round(result.futureValue).toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Yearly Balances Chart */}
            <div className="md:col-span-7 h-[160px] flex flex-col justify-center items-center rounded-xl border border-white/5 bg-zinc-900/20 p-2">
              <div className="text-[10px] uppercase font-bold text-zinc-500 mb-1">Savings Growth Timeline</div>
              <div className="w-full h-[120px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={result.schedule} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <XAxis dataKey="year" stroke="#52525b" fontSize={8} tickFormatter={(val) => `Yr ${val}`} />
                    <YAxis stroke="#52525b" fontSize={8} tickFormatter={(val) => `${val / 100000}L`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff', fontSize: '10px' }}
                      labelStyle={{ color: '#a1a1aa', fontSize: '9px' }}
                      formatter={(val: any) => `₹${Number(val).toLocaleString('en-IN')}`}
                      labelFormatter={(label: any) => `Year ${label}`}
                    />
                    <Bar dataKey="balance" fill="#6366f1" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          <InsightAlert insights={result.insights} type="success" />
        </div>
      </div>
    </CalculatorCard>
  );
};
