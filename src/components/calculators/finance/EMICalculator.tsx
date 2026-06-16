import React, { useState, useEffect } from 'react';
import { calculateEMI } from '../../../utils/financeCalc';
import { CalculatorCard } from '../../shared/CalculatorCard';
import { InsightAlert } from '../../shared/InsightAlert';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { CalculatorId, HistoryItem } from '../../../types';

interface EMICalculatorProps {
  onAddHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  trackView: (id: CalculatorId) => void;
  trackCalculation: (id: CalculatorId) => void;
}

export const EMICalculator: React.FC<EMICalculatorProps> = ({
  onAddHistory,
  isFavorite,
  onToggleFavorite,
  trackView,
  trackCalculation,
}) => {
  const [principal, setPrincipal] = useState<number>(5000000); // 50 Lakhs
  const [rate, setRate] = useState<number>(8.5);
  const [tenure, setTenure] = useState<number>(20); // 20 years

  useEffect(() => {
    trackView('emi');
  }, []);

  const result = calculateEMI(principal, rate, tenure);

  // Debounced history logger
  useEffect(() => {
    const handler = setTimeout(() => {
      onAddHistory({
        calculatorId: 'emi',
        calculatorName: 'EMI Calculator',
        query: `EMI for ₹${principal.toLocaleString('en-IN')} at ${rate}% for ${tenure} yrs`,
        inputs: { 'Loan Amount': principal, 'Interest Rate (%)': rate, 'Tenure (Years)': tenure },
        outputs: {
          'Monthly EMI': `₹${Math.round(result.emi).toLocaleString('en-IN')}`,
          'Total Interest': `₹${Math.round(result.totalInterest).toLocaleString('en-IN')}`,
          'Total Repayment': `₹${Math.round(result.totalPayment).toLocaleString('en-IN')}`,
        },
        insights: result.insights,
      });
      trackCalculation('emi');
    }, 1500);

    return () => clearTimeout(handler);
  }, [principal, rate, tenure]);

  const handleReset = () => {
    setPrincipal(5000000);
    setRate(8.5);
    setTenure(20);
  };

  const pieData = [
    { name: 'Principal Loan Amount', value: principal, color: '#6366f1' }, // Indigo
    { name: 'Total Interest Payable', value: result.totalInterest, color: '#f43f5e' }, // Rose
  ];

  return (
    <CalculatorCard
      id="emi"
      title="EMI Loan Calculator"
      description="Estimate monthly installments and see the amortization schedule of your mortgage or loan."
      onReset={handleReset}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Inputs Panel */}
        <div className="lg:col-span-5 space-y-6">
          {/* Loan Amount */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Loan Principal</label>
              <div className="relative">
                <span className="absolute left-2.5 top-1.5 text-zinc-500 text-xs">₹</span>
                <input
                  type="number"
                  value={principal}
                  onChange={(e) => setPrincipal(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-36 rounded-md bg-zinc-900 border border-white/5 py-1 pl-6 pr-2 text-right text-xs font-bold text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>
            <input
              type="range"
              min="100000"
              max="20000000"
              step="50000"
              value={principal}
              onChange={(e) => setPrincipal(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>₹1 Lakh</span>
              <span>₹2 Crores</span>
            </div>
          </div>

          {/* Interest Rate */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Interest Rate (p.a.)</label>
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
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Tenure</label>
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
              <span>1 Year</span>
              <span>30 Years</span>
            </div>
          </div>

          {/* Results Summary Box */}
          <div className="rounded-xl border border-white/5 bg-zinc-950 p-4 space-y-3 shadow-inner">
            <div className="flex justify-between items-center">
              <span className="text-xs text-zinc-400">Monthly EMI</span>
              <span className="text-lg font-bold text-white font-mono">₹{Math.round(result.emi).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-zinc-400">Total Interest Payable</span>
              <span className="text-sm font-semibold text-rose-400 font-mono">₹{Math.round(result.totalInterest).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center border-t border-white/5 pt-2">
              <span className="text-xs font-medium text-zinc-300">Total Repayment</span>
              <span className="text-md font-bold text-indigo-400 font-mono">₹{Math.round(result.totalPayment).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Visualizations Panel */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[240px]">
            {/* Donut Chart */}
            <div className="h-full flex flex-col justify-center items-center rounded-xl border border-white/5 bg-zinc-900/20 p-2">
              <div className="text-[10px] uppercase font-bold text-zinc-500 mb-1">Repayment Breakdown</div>
              <div className="w-full h-[180px] relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px' }} 
                      itemStyle={{ color: '#fff', fontSize: '11px' }}
                      formatter={(val: any) => `₹${Number(val).toLocaleString('en-IN')}`}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Centered label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Interest</span>
                  <span className="text-sm font-bold text-rose-400">{result.interestPercentage.toFixed(1)}%</span>
                </div>
              </div>
            </div>

            {/* Area Chart: Amortization Balance Decay */}
            <div className="h-full flex flex-col justify-center items-center rounded-xl border border-white/5 bg-zinc-900/20 p-2">
              <div className="text-[10px] uppercase font-bold text-zinc-500 mb-1">Outstanding Balance Curve</div>
              <div className="w-full h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={result.schedule} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="month" stroke="#52525b" fontSize={9} tickFormatter={(val) => `Yr ${val / 12}`} />
                    <YAxis stroke="#52525b" fontSize={9} tickFormatter={(val) => `${val / 100000}L`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px' }}
                      labelStyle={{ color: '#a1a1aa', fontSize: '10px' }}
                      itemStyle={{ color: '#818cf8', fontSize: '11px' }}
                      formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Balance']}
                      labelFormatter={(label: any) => `Month ${label} (Year ${Number(label) / 12})`}
                    />
                    <Area type="monotone" dataKey="remainingBalance" stroke="#6366f1" fill="rgba(99, 102, 241, 0.1)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Insights Panel */}
          <InsightAlert insights={result.insights} type={result.interestPercentage > 50 ? 'warning' : 'info'} />
        </div>
      </div>
    </CalculatorCard>
  );
};
