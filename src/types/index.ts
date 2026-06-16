export type CalculatorId =
  | 'emi'
  | 'gst'
  | 'sip'
  | 'compound'
  | 'affordability'
  | 'bmi'
  | 'calorie'
  | 'water'
  | 'age'
  | 'percentage'
  | 'units'
  | 'timezone';

export interface CalculatorDef {
  id: CalculatorId;
  name: string;
  description: string;
  suite: 'financial' | 'health' | 'utility';
  path: string;
  icon: string; // Lucide icon name
  keywords: string[];
}

export interface HistoryItem {
  id: string;
  calculatorId: CalculatorId;
  calculatorName: string;
  timestamp: number;
  query: string; // E.g. "EMI for 50L at 8.5% for 20y"
  inputs: Record<string, string | number>;
  outputs: Record<string, string | number>;
  insights: string[];
}

export interface CalculatorStats {
  views: number;
  calculations: number;
  lastUsed: number;
}

export interface AnalyticsData {
  [key: string]: CalculatorStats;
}
