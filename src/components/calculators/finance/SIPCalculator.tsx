import React, { useState, useEffect } from 'react';
import { calculateSIP } from '../../../utils/financeCalc';
import { CalculatorCard } from '../../shared/CalculatorCard';
import { InsightAlert } from '../../shared/InsightAlert';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { CalculatorId, HistoryItem } from '../../../types';

interface SIPCalculatorProps {
  onAddHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  trackView: (id: CalculatorId) => void;
  trackCalculation: (id: CalculatorId) => void;
}

export const SIPCalculator: React.FC<SIPCalculatorProps> = ({
  onAddHistory,
  isFavorite,
  onToggleFavorite,
  trackView,
  trackCalculation,
}) => {
  const [monthlyInvest, setMonthlyInvest] = useState<number>(10000);
  const [rate, setRate] = useState<number>(12);
  const [tenure, setTenure] = useState<number>(15);

  useEffect(() => {
    trackView('sip');
  }, []);

  const result = calculateSIP(monthlyInvest, rate, tenure);

  useEffect(() => {
    const handler = setTimeout(() => {
      onAddHistory({
        calculatorId: 'sip',
        calculatorName: 'SIP Calculator',
        query: `SIP of ₹${monthlyInvest.toLocaleString('en-IN')}/m at ${rate}% for ${tenure} yrs`,
        inputs: { 'Monthly Contribution': monthlyInvest, 'Expected Return (%)': rate, 'Tenure (Years)': tenure },
        outputs: {
          'Invested Amount': `₹${Math.round(result.totalInvested).toLocaleString('en-IN')}`,
          'Future Value': `₹${Math.round(result.futureValue).toLocaleString('en-IN')}`,
          'Returns Earned': `₹${Math.round(result.interestEarned).toLocaleString('en-IN')}`,
        },
        insights: result.insights,
      });
      trackCalculation('sip');
    }, 1500);

    return () => clearTimeout(handler);
  }, [monthlyInvest, rate, tenure]);

  const handleReset = () => {
    setMonthlyInvest(10000);
    setRate(12);
    setTenure(15);
  };

  return (
    <CalculatorCard
      id="sip"
      title="SIP Mutual Fund Projections"
      description="Calculate maturity amounts of systematic monthly investments with compounding return calculations."
      onReset={handleReset}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Panel */}
        <div className="lg:col-span-5 space-y-6">
          {/* Monthly Investment */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Monthly Contribution</label>
              <div className="relative">
                <span className="absolute left-2.5 top-1.5 text-zinc-500 text-xs">₹</span>
                <input
                  type="number"
                  value={monthlyInvest}
                  onChange={(e) => setMonthlyInvest(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-32 rounded-md bg-zinc-900 border border-white/5 py-1 pl-6 pr-2 text-right text-xs font-bold text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>
            <input
              type="range"
              min="500"
              max="100000"
              step="500"
              value={monthlyInvest}
              onChange={(e) => setMonthlyInvest(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>₹500/mo</span>
              <span>₹1 Lakh/mo</span>
            </div>
          </div>

          {/* Expected Return Rate */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Expected Annual Returns</label>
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
              min="2"
              max="25"
              step="0.5"
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>2%</span>
              <span>25%</span>
            </div>
          </div>

          {/* Tenure */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Investment Period</label>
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
              max="40"
              step="1"
              value={tenure}
              onChange={(e) => setTenure(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>1 Year</span>
              <span>40 Years</span>
            </div>
          </div>

          {/* Summary Box */}
          <div className="rounded-xl border border-white/5 bg-zinc-950 p-4 space-y-3 shadow-inner">
            <div className="flex justify-between items-center text-xs text-zinc-400">
              <span>Invested Capital</span>
              <span className="font-semibold text-white font-mono">₹{Math.round(result.totalInvested).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center text-xs text-zinc-400">
              <span>Wealth Gain portion</span>
              <span className="font-semibold text-emerald-400 font-mono">₹{Math.round(result.interestEarned).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center border-t border-white/5 pt-2 font-bold">
              <span className="text-sm text-zinc-300">Total Projected Value</span>
              <span className="text-md text-indigo-400 font-mono">₹{Math.round(result.futureValue).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Visualizations Panel */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
          {/* Stacked Area Chart for Year-by-Year Growth */}
          <div className="h-[240px] flex flex-col justify-center items-center rounded-xl border border-white/5 bg-zinc-900/20 p-4">
            <div className="text-[10px] uppercase font-bold text-zinc-500 mb-2">Compound Growth Horizon</div>
            <div className="w-full h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.schedule} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <XAxis dataKey="year" stroke="#52525b" fontSize={9} tickFormatter={(val) => `Yr ${val}`} />
                  <YAxis stroke="#52525b" fontSize={9} tickFormatter={(val) => `${val / 100000}L`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px' }}
                    labelStyle={{ color: '#a1a1aa', fontSize: '10px' }}
                    itemStyle={{ fontSize: '11px' }}
                    formatter={(val: any) => `₹${Number(val).toLocaleString('en-IN')}`}
                    labelFormatter={(label: any) => `Year ${label}`}
                  />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: '10px', color: '#a1a1aa', marginTop: '10px' }} />
                  <Area type="monotone" name="Invested Capital" dataKey="totalInvested" stackId="1" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} />
                  <Area type="monotone" name="Projected Returns" dataKey="growth" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.25} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <InsightAlert insights={result.insights} type={rate >= 15 ? 'success' : 'info'} />
        </div>
      </div>
    </CalculatorCard>
  );
};
