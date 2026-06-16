import React, { useState, useEffect } from 'react';
import { convertUnits, unitConversions, UnitCategory } from '../../../utils/utilityCalc';
import { CalculatorCard } from '../../shared/CalculatorCard';
import { CalculatorId, HistoryItem } from '../../../types';
import { InsightAlert } from '../../shared/InsightAlert';
import { ArrowLeftRight } from 'lucide-react';

interface UnitConverterProps {
  onAddHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  trackView: (id: CalculatorId) => void;
  trackCalculation: (id: CalculatorId) => void;
}

export const UnitConverter: React.FC<UnitConverterProps> = ({
  onAddHistory,
  isFavorite,
  onToggleFavorite,
  trackView,
  trackCalculation,
}) => {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [inputValue, setInputValue] = useState<number>(1);
  const [fromUnit, setFromUnit] = useState<string>('meters');
  const [toUnit, setToUnit] = useState<string>('kilometers');

  useEffect(() => {
    trackView('units');
  }, []);

  // Update dropdown select boxes when the active category changes
  useEffect(() => {
    const list = unitConversions[category].units;
    setFromUnit(list[0]);
    setToUnit(list[1] || list[0]);
  }, [category]);

  const outputValue = convertUnits(inputValue, fromUnit, toUnit, category);

  useEffect(() => {
    const handler = setTimeout(() => {
      onAddHistory({
        calculatorId: 'units',
        calculatorName: 'Unit Converter',
        query: `Convert ${inputValue} ${fromUnit} to ${toUnit}`,
        inputs: { Category: category, Value: inputValue, 'From Unit': fromUnit, 'To Unit': toUnit },
        outputs: { 'Result Value': `${outputValue} ${toUnit}` },
        insights: [
          `${inputValue} ${fromUnit} is equivalent to ${outputValue} ${toUnit}.`,
          `This category is: ${category.charAt(0).toUpperCase() + category.slice(1)}.`,
        ],
      });
      trackCalculation('units');
    }, 1500);

    return () => clearTimeout(handler);
  }, [inputValue, fromUnit, toUnit, category]);

  const handleReset = () => {
    setCategory('length');
    setInputValue(1);
    setFromUnit('meters');
    setToUnit('kilometers');
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const categories: Array<{ label: string; val: UnitCategory }> = [
    { label: 'Length', val: 'length' },
    { label: 'Weight / Mass', val: 'weight' },
    { label: 'Temperature', val: 'temperature' },
    { label: 'Area Space', val: 'area' },
    { label: 'Liquid Volume', val: 'volume' },
  ];

  return (
    <CalculatorCard
      id="units"
      title="Universal Dimensional Converter"
      description="Convert physical quantities between metric and imperial standards."
      onReset={handleReset}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Category selector panel */}
        <div className="lg:col-span-4 space-y-2">
          <label className="block text-xs uppercase tracking-wider font-bold text-zinc-400">Measurement Type</label>
          <div className="flex flex-col gap-1">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.val}
                onClick={() => setCategory(cat.val)}
                className={`w-full text-left py-2 px-3 text-xs font-semibold rounded-lg border transition-all ${
                  category === cat.val
                    ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400'
                    : 'border-white/5 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Input/Output converter grid */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
            
            {/* Input field */}
            <div className="md:col-span-5 space-y-2">
              <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-wider">From Unit</label>
              <div className="space-y-2">
                <select
                  value={fromUnit}
                  onChange={(e) => setFromUnit(e.target.value)}
                  className="w-full rounded bg-zinc-900 border border-white/5 py-2 px-3 text-xs font-bold text-white outline-none focus:border-indigo-500 capitalize"
                >
                  {unitConversions[category].units.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={inputValue}
                  onChange={(e) => setInputValue(parseFloat(e.target.value) || 0)}
                  className="w-full rounded bg-zinc-900 border border-white/5 py-2 px-3 text-sm font-bold text-white outline-none focus:border-indigo-500 font-mono"
                />
              </div>
            </div>

            {/* Swap button */}
            <div className="md:col-span-1 flex justify-center pt-4 md:pt-0">
              <button
                type="button"
                onClick={handleSwap}
                className="rounded-full bg-zinc-900 border border-white/5 p-2 text-zinc-400 hover:border-indigo-500 hover:text-indigo-400 transition-colors"
                title="Swap units"
              >
                <ArrowLeftRight size={14} className="rotate-90 md:rotate-0" />
              </button>
            </div>

            {/* Output field */}
            <div className="md:col-span-5 space-y-2">
              <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-wider">To Unit</label>
              <div className="space-y-2">
                <select
                  value={toUnit}
                  onChange={(e) => setToUnit(e.target.value)}
                  className="w-full rounded bg-zinc-900 border border-white/5 py-2 px-3 text-xs font-bold text-white outline-none focus:border-indigo-500 capitalize"
                >
                  {unitConversions[category].units.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
                <div className="w-full rounded bg-zinc-950 border border-white/5 py-2 px-3 text-sm font-bold text-indigo-400 select-all font-mono min-h-[38px] flex items-center">
                  {outputValue.toLocaleString()}
                </div>
              </div>
            </div>

          </div>

          <InsightAlert
            insights={[
              `${inputValue} ${fromUnit} = ${outputValue} ${toUnit}`,
              `Standard base conversion unit is: ${unitConversions[category].base}.`,
            ]}
            type="info"
          />
        </div>
      </div>
    </CalculatorCard>
  );
};
