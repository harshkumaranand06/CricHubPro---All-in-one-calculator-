import React, { useState, useEffect } from 'react';
import { calculateLoanAffordability } from '../../../utils/financeCalc';
import { CalculatorCard } from '../../shared/CalculatorCard';
import { InsightAlert } from '../../shared/InsightAlert';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { CalculatorId, HistoryItem } from '../../../types';

interface AffordabilityCalculatorProps {
  onAddHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  trackView: (id: CalculatorId) => void;
  trackCalculation: (id: CalculatorId) => void;
}

export const AffordabilityCalculator: React.FC<AffordabilityCalculatorProps> = ({
  onAddHistory,
  isFavorite,
  onToggleFavorite,
  trackView,
  trackCalculation,
}) => {
  const [monthlyIncome, setMonthlyIncome] = useState<number>(150000); // 1.5 Lakhs
  const [existingEMI, setExistingEMI] = useState<number>(20000); // 20k
  const [rate, setRate] = useState<number>(8.5);
  const [tenure, setTenure] = useState<number>(20);

  useEffect(() => {
    trackView('affordability');
  }, []);

  const result = calculateLoanAffordability(monthlyIncome, existingEMI, rate, tenure);

  useEffect(() => {
    const handler = setTimeout(() => {
      onAddHistory({
        calculatorId: 'affordability',
        calculatorName: 'Loan Affordability',
        query: `Loan affordability for ₹${monthlyIncome.toLocaleString('en-IN')}/m income with ₹${existingEMI.toLocaleString('en-IN')} current EMI`,
        inputs: { 'Monthly Income': monthlyIncome, 'Existing EMIs': existingEMI, 'Interest Rate (%)': rate, 'Tenure (Yrs)': tenure },
        outputs: {
          'Affordable Loan': `₹${Math.round(result.affordableLoanAmount).toLocaleString('en-IN')}`,
          'Max Affordable EMI': `₹${Math.round(result.maxAffordableEMI).toLocaleString('en-IN')}`,
          'DTI Ratio': `${result.dtiRatio.toFixed(1)}%`,
        },
        insights: result.insights,
      });
      trackCalculation('affordability');
    }, 1500);

    return () => clearTimeout(handler);
  }, [monthlyIncome, existingEMI, rate, tenure]);

  const handleReset = () => {
    setMonthlyIncome(150000);
    setExistingEMI(20000);
    setRate(8.5);
    setTenure(20);
  };

  // Cash allocation representation
  // Safe DTI limit is 35% of income. 65% is standard living cost.
  // We split income into: Existing Debt, New Debt Capacity (maxAffordableEMI), and Free Cash / Living Expenses
  const debtTotal = existingEMI + result.maxAffordableEMI;
  const freeCash = monthlyIncome - debtTotal;

  const pieData = [
    { name: 'Existing EMIs', value: existingEMI, color: '#f43f5e' }, // Rose
    { name: 'Affordable New EMI Capacity', value: result.maxAffordableEMI, color: '#10b981' }, // Emerald
    { name: 'Living Expenses & Savings', value: Math.max(0, freeCash), color: '#3f3f46' }, // Zinc
  ].filter(item => item.value > 0);

  return (
    <CalculatorCard
      id="affordability"
      title="Loan Affordability Calculator"
      description="Assess your home or personal loan borrowing power based on standard debt-to-income (DTI) bounds."
      onReset={handleReset}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Panel */}
        <div className="lg:col-span-5 space-y-6">
          {/* Monthly Income */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Monthly Take-Home Income</label>
              <div className="relative">
                <span className="absolute left-2.5 top-1.5 text-zinc-500 text-xs">₹</span>
                <input
                  type="number"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-32 rounded-md bg-zinc-900 border border-white/5 py-1 pl-6 pr-2 text-right text-xs font-bold text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>
            <input
              type="range"
              min="20000"
              max="1000000"
              step="5000"
              value={monthlyIncome}
              onChange={(e) => setMonthlyIncome(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>₹20k/mo</span>
              <span>₹10 Lakhs/mo</span>
            </div>
          </div>

          {/* Existing EMIs */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Existing Monthly EMIs</label>
              <div className="relative">
                <span className="absolute left-2.5 top-1.5 text-zinc-500 text-xs">₹</span>
                <input
                  type="number"
                  value={existingEMI}
                  onChange={(e) => setExistingEMI(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-32 rounded-md bg-zinc-900 border border-white/5 py-1 pl-6 pr-2 text-right text-xs font-bold text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="200000"
              step="2000"
              value={existingEMI}
              onChange={(e) => setExistingEMI(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-zinc-600">
              <span>₹0/mo</span>
              <span>₹2 Lakhs/mo</span>
            </div>
          </div>

          {/* Interest Rate */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Assumed Interest Rate</label>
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
              min="5"
              max="18"
              step="0.1"
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          {/* Tenure */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs uppercase tracking-wider font-bold text-zinc-400">Loan Tenure</label>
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
              min="5"
              max="30"
              step="1"
              value={tenure}
              onChange={(e) => setTenure(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>
        </div>

        {/* Visualizations Panel */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            {/* Outputs Box */}
            <div className="md:col-span-6 space-y-3 rounded-xl border border-white/5 bg-zinc-900/10 p-4 shadow-inner">
              <div className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 border-b border-white/5 pb-2">Borrowing Results</div>
              
              <div className="flex justify-between items-center text-xs py-1">
                <span className="text-zinc-400">Max Affordable EMI</span>
                <span className="font-semibold text-white font-mono">₹{Math.round(result.maxAffordableEMI).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center text-xs py-1">
                <span className="text-zinc-400">Total Debt Commitment</span>
                <span className="font-semibold text-zinc-300 font-mono">₹{debtTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center text-xs border-b border-white/5 pb-2 py-1">
                <span className="text-zinc-400">Debt-to-Income (DTI)</span>
                <span className={`font-bold font-mono ${result.isSafe ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {result.dtiRatio.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between items-center text-sm pt-2 font-bold">
                <span className="text-white">Max Affordable Loan</span>
                <span className="text-indigo-400 font-mono">₹{Math.round(result.affordableLoanAmount).toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Income Allocation Donut Chart */}
            <div className="md:col-span-6 h-[170px] flex flex-col justify-center items-center rounded-xl border border-white/5 bg-zinc-900/20 p-2">
              <div className="text-[10px] uppercase font-bold text-zinc-500 mb-1">Income Allocation Split</div>
              <div className="w-full h-[120px] relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={32}
                      outerRadius={48}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff', fontSize: '10px' }}
                      formatter={(val: any) => `₹${Number(val).toLocaleString('en-IN')}`}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[8px] text-zinc-500 uppercase tracking-widest font-semibold">DTI</span>
                  <span className={`text-xs font-bold ${result.isSafe ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {result.dtiRatio.toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>

          </div>

          <InsightAlert insights={result.insights} type={result.isSafe ? 'success' : 'warning'} />
        </div>
      </div>
    </CalculatorCard>
  );
};
