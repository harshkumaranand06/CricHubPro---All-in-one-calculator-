import React, { useState, useEffect } from 'react';
import { convertTimeZone, timeZones } from '../../../utils/utilityCalc';
import { CalculatorCard } from '../../shared/CalculatorCard';
import { CalculatorId, HistoryItem } from '../../../types';
import { InsightAlert } from '../../shared/InsightAlert';
import { ArrowLeftRight, Globe } from 'lucide-react';

interface TimeZoneConverterProps {
  onAddHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  trackView: (id: CalculatorId) => void;
  trackCalculation: (id: CalculatorId) => void;
}

export const TimeZoneConverter: React.FC<TimeZoneConverterProps> = ({
  onAddHistory,
  isFavorite,
  onToggleFavorite,
  trackView,
  trackCalculation,
}) => {
  const [baseTime, setBaseTime] = useState<string>('12:00');
  const [fromZone, setFromZone] = useState<string>('IST');
  const [toZone, setToZone] = useState<string>('EST');

  useEffect(() => {
    trackView('timezone');
  }, []);

  const convertedTime = convertTimeZone(baseTime, fromZone, toZone);

  useEffect(() => {
    const handler = setTimeout(() => {
      onAddHistory({
        calculatorId: 'timezone',
        calculatorName: 'Time Zone Converter',
        query: `Convert time ${baseTime} ${fromZone} to ${toZone}`,
        inputs: { Time: baseTime, 'From Zone': fromZone, 'To Zone': toZone },
        outputs: { 'Converted Time': `${convertedTime} ${toZone}` },
        insights: [
          `When it is ${baseTime} in ${fromZone}, it is ${convertedTime} in ${toZone}.`,
          `This tool evaluates timezone differences dynamically based on your system location offsets.`,
        ],
      });
      trackCalculation('timezone');
    }, 1500);

    return () => clearTimeout(handler);
  }, [baseTime, fromZone, toZone]);

  const handleReset = () => {
    setBaseTime('12:00');
    setFromZone('IST');
    setToZone('EST');
  };

  const handleSwap = () => {
    setFromZone(toZone);
    setToZone(fromZone);
  };

  return (
    <CalculatorCard
      id="timezone"
      title="Global Time Zone Converter"
      description="Plan meetings and convert timestamps between major international time zones instantly."
      onReset={handleReset}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Info Panel */}
        <div className="lg:col-span-4 flex flex-col justify-center items-center rounded-xl border border-white/5 bg-zinc-900/20 p-6 text-center">
          <Globe size={40} className="text-indigo-400 mb-3 animate-spin-slow" style={{ animationDuration: '20s' }} />
          <h3 className="text-sm font-semibold text-white">World Clock Coordinator</h3>
          <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
            Select timezone codes (such as IST, EST, or UTC) and adjust the clock. The coordinates resolve using standard formatting options.
          </p>
        </div>

        {/* Form Panel */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
            
            {/* Input field */}
            <div className="md:col-span-5 space-y-2">
              <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Source Time</label>
              <div className="space-y-2">
                <select
                  value={fromZone}
                  onChange={(e) => setFromZone(e.target.value)}
                  className="w-full rounded bg-zinc-900 border border-white/5 py-2 px-3 text-xs font-bold text-white outline-none focus:border-indigo-500"
                >
                  {timeZones.map((tz) => (
                    <option key={tz.code} value={tz.code}>
                      {tz.code} - {tz.name}
                    </option>
                  ))}
                </select>
                <input
                  type="time"
                  value={baseTime}
                  onChange={(e) => setBaseTime(e.target.value)}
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
                title="Swap time zones"
              >
                <ArrowLeftRight size={14} className="rotate-90 md:rotate-0" />
              </button>
            </div>

            {/* Output field */}
            <div className="md:col-span-5 space-y-2">
              <label className="block text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Target Time</label>
              <div className="space-y-2">
                <select
                  value={toZone}
                  onChange={(e) => setToZone(e.target.value)}
                  className="w-full rounded bg-zinc-900 border border-white/5 py-2 px-3 text-xs font-bold text-white outline-none focus:border-indigo-500"
                >
                  {timeZones.map((tz) => (
                    <option key={tz.code} value={tz.code}>
                      {tz.code} - {tz.name}
                    </option>
                  ))}
                </select>
                <div className="w-full rounded bg-zinc-950 border border-white/5 py-2 px-3 text-sm font-bold text-indigo-400 select-all font-mono min-h-[38px] flex items-center">
                  {convertedTime} {toZone}
                </div>
              </div>
            </div>

          </div>

          <InsightAlert
            insights={[
              `Source Time: ${baseTime} (${fromZone})`,
              `Converted Target: ${convertedTime} (${toZone})`,
            ]}
            type="info"
          />
        </div>
      </div>
    </CalculatorCard>
  );
};
