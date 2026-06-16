import { useLocalStorage } from './useLocalStorage';
import { CalculatorId, AnalyticsData } from '../types';

export function useCalculatorTracker() {
  const [analytics, setAnalytics] = useLocalStorage<AnalyticsData>('calchub_analytics', {});

  const trackView = (id: CalculatorId) => {
    setAnalytics((prev) => {
      const current = prev[id] || { views: 0, calculations: 0, lastUsed: 0 };
      return {
        ...prev,
        [id]: {
          ...current,
          views: current.views + 1,
          lastUsed: Date.now(),
        },
      };
    });
  };

  const trackCalculation = (id: CalculatorId) => {
    setAnalytics((prev) => {
      const current = prev[id] || { views: 0, calculations: 0, lastUsed: 0 };
      return {
        ...prev,
        [id]: {
          ...current,
          calculations: current.calculations + 1,
          lastUsed: Date.now(),
        },
      };
    });
  };

  const getMostUsed = (): { id: CalculatorId; calculations: number } | null => {
    let mostUsedId: CalculatorId | null = null;
    let maxCalcs = 0;

    Object.entries(analytics).forEach(([key, stats]) => {
      if (stats.calculations > maxCalcs) {
        maxCalcs = stats.calculations;
        mostUsedId = key as CalculatorId;
      }
    });

    return mostUsedId ? { id: mostUsedId, calculations: maxCalcs } : null;
  };

  const getTotalCalculations = (): number => {
    return Object.values(analytics).reduce((sum, item) => sum + item.calculations, 0);
  };

  return {
    analytics,
    trackView,
    trackCalculation,
    getMostUsed,
    getTotalCalculations,
  };
}
