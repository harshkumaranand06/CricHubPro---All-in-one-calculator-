import React, { useState, useEffect } from 'react';
import { calculateGST } from '../../../utils/financeCalc';
import { CalculatorCard } from '../../shared/CalculatorCard';
import { InsightAlert } from '../../shared/InsightAlert';
import { BarChart, Bar, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { CalculatorId, HistoryItem } from '../../../types';

interface GSTCalculatorProps {
  onAddHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  trackView: (id: CalculatorId) => void;
  trackCalculation: (id: CalculatorId) => void;
}

export const GSTCalculator: React.FC<GSTCalculatorProps> = ({
  onAddHistory,
  isFavorite,
  onToggleFavorite,
  trackView,
  trackCalculation,
}) => {
  const [amount, setAmount] = useState<number>(10000);
  const [rate, setRate] = useState<number>(18);
  const [isInclusive, setIsInclusive] = useState<boolean>(false);

  useEffect(() => {
    trackView('gst');
  }, []);

  const result = calculateGST(amount, rate, isInclusive);

  useEffect(() => {
    const handler = setTimeout(() => {
      onAddHistory({
        calculatorId: 'gst',
        calculatorName: 'GST Calculator',
        query: `GST calculation of ₹${amount.toLocaleString('en-IN')} ${isInclusive ? 'Incl.' : 'Excl.'} at ${rate}%`,
        inputs: { Amount: amount, 'GST Rate (%)': rate, 'Is Inclusive': isInclusive ? 'Yes' : 'No' },
        outputs: {
          'Base Value': `₹${Math.round(result.baseAmount).toLocaleString('en-IN')}`,
          'GST Amount': `₹${Math.round(result.gstAmount).toLocaleString('en-IN')}`,
          'Total Amount': `₹${Math.round(result.totalAmount).toLocaleString('en-IN')}`,
        },
        insights: result.insights,
      });
      trackCalculation('gst');
    }, 1500);

    return () => clearTimeout(handler);
  }, [amount, rate, isInclusive]);

  const handleReset = () => {
    setAmount(10000);
    setRate(18);
    setIsInclusive(false);
  };

  const gstRatesSlabs = [5, 12, 18, 28];

  const chartData = [
    { name: 'Base Amount', value: Math.round(result.baseAmount), fill: '#6366f1' },
    { name: 'GST portion', value: Math.round(result.gstAmount), fill: '#10b981' },
  ];

  return (
    <CalculatorCard
      id="gst"
      title="GST Tax Calculator"
      description="Compute CGST, SGST, and IGST for inclusive and exclusive price quotes."
      onReset={handleReset}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Panel */}
        <div className="lg:col-span-5 space-y-6">
          {/* Amount input */}
          <div className="space-y-2">
            <label className="block text-xs uppercase tracking-wider font-bold text-zinc-400">Total Base or Invoice Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-zinc-500 text-sm">₹</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full rounded-lg bg-zinc-900 border border-white/5 py-2.5 pl-7 pr-3 text-sm font-bold text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Exclusive vs Inclusive toggle */}
          <div className="space-y-2">
            <label className="block text-xs uppercase tracking-wider font-bold text-zinc-400">GST Calculation Type</label>
            <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1 rounded-lg border border-white/5">
              <button
                type="button"
                onClick={() => setIsInclusive(false)}
                className={`py-2 text-xs font-semibold rounded-md transition-all ${
                  !isInclusive 
                    ? 'bg-indigo-500 text-white shadow-md shadow-indigo-950/40' 
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                GST Exclusive (+)
              </button>
              <button
                type="button"
                onClick={() => setIsInclusive(true)}
                className={`py-2 text-xs font-semibold rounded-md transition-all ${
                  isInclusive 
                    ? 'bg-indigo-500 text-white shadow-md shadow-indigo-950/40' 
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                GST Inclusive (−)
              </button>
            </div>
          </div>

          {/* Slabs / Rates selection */}
          <div className="space-y-2">
            <label className="block text-xs uppercase tracking-wider font-bold text-zinc-400">GST Slab Rate</label>
            <div className="grid grid-cols-4 gap-2">
              {gstRatesSlabs.map((slab) => (
                <button
                  type="button"
                  key={slab}
                  onClick={() => setRate(slab)}
                  className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                    rate === slab
                      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400'
                      : 'border-white/5 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-white'
                  }`}
                >
                  {slab}%
                </button>
              ))}
            </div>
            <div className="pt-2">
              <div className="flex justify-between items-center text-xs text-zinc-400">
                <span>Or input custom rate:</span>
                <div className="relative w-20">
                  <input
                    type="number"
                    value={rate}
                    onChange={(e) => setRate(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full rounded-md bg-zinc-900 border border-white/5 py-1 px-2 text-right text-xs font-bold text-white outline-none focus:border-indigo-500"
                  />
                  <span className="absolute right-2 top-1.5 text-zinc-500 text-[10px]">%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Output and Visualization Panel */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            {/* Output items */}
            <div className="md:col-span-6 space-y-3 rounded-xl border border-white/5 bg-zinc-900/10 p-4 shadow-inner">
              <div className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 border-b border-white/5 pb-2">Tax Split Details</div>
              
              <div className="flex justify-between items-center text-xs py-1">
                <span className="text-zinc-400">Base Net Price</span>
                <span className="font-semibold text-white font-mono">₹{Math.round(result.baseAmount).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center text-xs py-1">
                <span className="text-zinc-400">CGST ({(rate / 2).toFixed(1)}%)</span>
                <span className="font-semibold text-zinc-300 font-mono">₹{Math.round(result.gstAmount / 2).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center text-xs py-1">
                <span className="text-zinc-400">SGST ({(rate / 2).toFixed(1)}%)</span>
                <span className="font-semibold text-zinc-300 font-mono">₹{Math.round(result.gstAmount / 2).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center text-xs border-b border-white/5 pb-2 py-1">
                <span className="text-zinc-400">Total Tax (GST)</span>
                <span className="font-bold text-emerald-400 font-mono">₹{Math.round(result.gstAmount).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center text-sm pt-2 font-bold">
                <span className="text-white">Total Gross Invoice</span>
                <span className="text-indigo-400 font-mono">₹{Math.round(result.totalAmount).toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Simple Bar Chart */}
            <div className="md:col-span-6 h-[170px] flex flex-col justify-center items-center rounded-xl border border-white/5 bg-zinc-900/20 p-2">
              <div className="text-[10px] uppercase font-bold text-zinc-500 mb-2">Cost Components</div>
              <div className="w-full h-[120px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <XAxis dataKey="name" stroke="#52525b" fontSize={9} />
                    <YAxis stroke="#52525b" fontSize={9} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff', fontSize: '11px' }}
                      formatter={(val: any) => `₹${Number(val).toLocaleString('en-IN')}`}
                    />
                    <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.fill} />
                      ))}
                    </Bar>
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
