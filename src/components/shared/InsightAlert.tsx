import React from 'react';
import { Lightbulb, AlertTriangle, CheckCircle } from 'lucide-react';

interface InsightAlertProps {
  insights: string[];
  type?: 'info' | 'warning' | 'success';
}

export const InsightAlert: React.FC<InsightAlertProps> = ({
  insights,
  type = 'info',
}) => {
  if (!insights || insights.length === 0) return null;

  const getStyle = () => {
    switch (type) {
      case 'warning':
        return {
          border: 'border-amber-500/20',
          bg: 'bg-amber-500/5',
          text: 'text-amber-300',
          icon: <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />,
        };
      case 'success':
        return {
          border: 'border-emerald-500/20',
          bg: 'bg-emerald-500/5',
          text: 'text-emerald-300',
          icon: <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0" />,
        };
      case 'info':
      default:
        return {
          border: 'border-indigo-500/20',
          bg: 'bg-indigo-500/5',
          text: 'text-indigo-300',
          icon: <Lightbulb className="h-5 w-5 text-indigo-400 shrink-0" />,
        };
    }
  };

  const style = getStyle();

  return (
    <div className={`flex gap-3 rounded-lg border p-4 ${style.border} ${style.bg} ${style.text}`}>
      {style.icon}
      <div className="flex flex-col gap-1">
        <h4 className="font-semibold text-white text-sm">Smart Insights</h4>
        <ul className="list-disc pl-4 space-y-1.5 text-xs text-zinc-300">
          {insights.map((insight, idx) => (
            <li key={idx} className="leading-relaxed">
              {insight}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
