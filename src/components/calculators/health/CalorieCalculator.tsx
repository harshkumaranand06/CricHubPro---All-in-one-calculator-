import React, { useState, useEffect } from 'react';
import { calculateCalories } from '../../../utils/healthCalc';
import { CalculatorCard } from '../../shared/CalculatorCard';
import { InsightAlert } from '../../shared/InsightAlert';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { CalculatorId, HistoryItem } from '../../../types';

interface CalorieCalculatorProps {
  onAddHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  trackView: (id: CalculatorId) => void;
  trackCalculation: (id: CalculatorId) => void;
}

export const CalorieCalculator: React.FC<CalorieCalculatorProps> = ({
  onAddHistory,
  isFavorite,
  onToggleFavorite,
  trackView,
  trackCalculation,
}) => {
  const [weight, setWeight] = useState<number>(70);
  const [height, setHeight] = useState<number>(175);
  const [age, setAge] = useState<number>(25);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [activity, setActivity] = useState<'sedentary' | 'light' | 'moderate' | 'active' | 'extra'>('moderate');

  useEffect(() => {
    trackView('calorie');
  }, []);

  const result = calculateCalories(weight, height, age, gender, activity);

  useEffect(() => {
    const handler = setTimeout(() => {
      onAddHistory({
        calculatorId: 'calorie',
        calculatorName: 'Calorie Needs',
        query: `Calories for ${weight}kg, ${height}cm, ${age}y ${gender} (${activity} activity)`,
        inputs: { Weight: `${weight} kg`, Height: `${height} cm`, Age: age, Gender: gender, Activity: activity },
        outputs: {
          'BMR (kcal)': result.bmr,
          'TDEE (kcal)': result.tdee,
          'Lose Weight (kcal)': result.targets.loseWeight,
          'Maintain Weight (kcal)': result.targets.maintain,
          'Gain Weight (kcal)': result.targets.gainWeight,
        },
        insights: result.insights,
      });
      trackCalculation('calorie');
    }, 1500);

    return () => clearTimeout(handler);
  }, [weight, height, age, gender, activity]);

  const handleReset = () => {
    setWeight(70);
    setHeight(175);
    setAge(25);
    setGender('male');
    setActivity('moderate');
  };

  const activityOptions = [
    { label: 'Sedentary (Office job)', val: 'sedentary' },
    { label: 'Lightly Active (1-2 days exercise)', val: 'light' },
    { label: 'Moderately Active (3-4 days exercise)', val: 'moderate' },
    { label: 'Highly Active (5-6 days exercise)', val: 'active' },
    { label: 'Extra Active (Physical job/athlete)', val: 'extra' },
  ] as const;

  // Recharts target data
  const targetData = [
    { name: 'Lose Weight (-500)', kcal: result.targets.loseWeight, fill: '#06b6d4' },
    { name: 'Maintain (TDEE)', kcal: result.targets.maintain, fill: '#10b981' },
    { name: 'Gain Weight (+500)', kcal: result.targets.gainWeight, fill: '#8b5cf6' },
  ];

  // Macros split pie chart data
  const macroData = [
    { name: 'Carbohydrates (40%)', value: result.macros.carbGrams, calories: result.macros.carbGrams * 4, color: '#f59e0b' },
    { name: 'Protein (30%)', value: result.macros.proteinGrams, calories: result.macros.proteinGrams * 4, color: '#f43f5e' },
    { name: 'Fats (30%)', value: result.macros.fatGrams, calories: result.macros.fatGrams * 9, color: '#06b6d4' },
  ];

  return (
    <CalculatorCard
      id="calorie"
      title="Calorie & Macro Estimator"
      description="Estimate daily basal metabolic rate (BMR) and caloric thresholds for custom fitness goals."
      onReset={handleReset}
      isFavorite={isFavorite}
      onToggleFavorite={onToggleFavorite}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Panel */}
        <div className="lg:col-span-5 space-y-5">
          {/* Gender selection */}
          <div className="space-y-2">
            <label className="block text-xs uppercase tracking-wider font-bold text-zinc-400">Biological Sex</label>
            <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1 rounded-lg border border-white/5">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`py-1.5 text-xs font-semibold rounded-md transition-all ${
                  gender === 'male' 
                    ? 'bg-indigo-500 text-white shadow-md shadow-indigo-950/40' 
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Male
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`py-1.5 text-xs font-semibold rounded-md transition-all ${
                  gender === 'female' 
                    ? 'bg-indigo-500 text-white shadow-md shadow-indigo-950/40' 
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Female
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Age */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-zinc-400">Age (years)</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full rounded-md bg-zinc-900 border border-white/5 py-1.5 px-2.5 text-sm font-semibold text-white outline-none focus:border-indigo-500"
              />
            </div>
            {/* Weight */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-zinc-400">Weight (kg)</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(Math.max(5, parseInt(e.target.value) || 5))}
                className="w-full rounded-md bg-zinc-900 border border-white/5 py-1.5 px-2.5 text-sm font-semibold text-white outline-none focus:border-indigo-500"
              />
            </div>
            {/* Height */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-zinc-400">Height (cm)</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(Math.max(30, parseInt(e.target.value) || 30))}
                className="w-full rounded-md bg-zinc-900 border border-white/5 py-1.5 px-2.5 text-sm font-semibold text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Activity Dropdown */}
          <div className="space-y-2">
            <label className="block text-xs uppercase tracking-wider font-bold text-zinc-400">Daily Activity Multiplier</label>
            <select
              value={activity}
              onChange={(e) => setActivity(e.target.value as any)}
              className="w-full rounded-lg bg-zinc-900 border border-white/5 py-2.5 px-3 text-xs font-semibold text-white outline-none focus:border-indigo-500"
            >
              {activityOptions.map((opt) => (
                <option key={opt.val} value={opt.val}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Outputs and Visualization Panel */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            {/* Target Calories Chart */}
            <div className="md:col-span-6 h-[175px] flex flex-col justify-center items-center rounded-xl border border-white/5 bg-zinc-900/20 p-2">
              <div className="text-[10px] uppercase font-bold text-zinc-500 mb-1">Calorie Targets (kcal)</div>
              <div className="w-full h-[130px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={targetData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                    <XAxis dataKey="name" stroke="#52525b" fontSize={8} />
                    <YAxis stroke="#52525b" fontSize={8} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff', fontSize: '9px' }}
                      formatter={(val: any) => `${val} kcal`}
                    />
                    <Bar dataKey="kcal" radius={[2, 2, 0, 0]}>
                      {targetData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Macros Donut Chart */}
            <div className="md:col-span-6 h-[175px] flex flex-col justify-center items-center rounded-xl border border-white/5 bg-zinc-900/20 p-2">
              <div className="text-[10px] uppercase font-bold text-zinc-500 mb-1">Maintenance Macros split (g)</div>
              <div className="w-full h-[130px] relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={macroData}
                      cx="50%"
                      cy="50%"
                      innerRadius={28}
                      outerRadius={42}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {macroData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px' }}
                      itemStyle={{ color: '#fff', fontSize: '9px' }}
                      formatter={(val: any, name: any, props: any) => [`${val}g (${props.payload.calories} kcal)`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Central BMR label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[8px] text-zinc-500 uppercase tracking-widest font-semibold font-mono">TDEE</span>
                  <span className="text-xs font-bold text-white font-mono">{Math.round(result.tdee)}</span>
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
