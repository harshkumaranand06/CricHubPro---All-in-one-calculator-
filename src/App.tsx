import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useCalculatorTracker } from './hooks/useCalculatorTracker';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { DashboardHome } from './components/dashboard/DashboardHome';
import { EMICalculator } from './components/calculators/finance/EMICalculator';
import { GSTCalculator } from './components/calculators/finance/GSTCalculator';
import { SIPCalculator } from './components/calculators/finance/SIPCalculator';
import { CompoundCalculator } from './components/calculators/finance/CompoundCalculator';
import { AffordabilityCalculator } from './components/calculators/finance/AffordabilityCalculator';
import { BMICalculator } from './components/calculators/health/BMICalculator';
import { CalorieCalculator } from './components/calculators/health/CalorieCalculator';
import { WaterCalculator } from './components/calculators/health/WaterCalculator';
import { AgeCalculator } from './components/calculators/utility/AgeCalculator';
import { PercentageCalculator } from './components/calculators/utility/PercentageCalculator';
import { UnitConverter } from './components/calculators/utility/UnitConverter';
import { TimeZoneConverter } from './components/calculators/utility/TimeZoneConverter';
import { HistoryItem, CalculatorId } from './types';

function App() {
  const [history, setHistory] = useLocalStorage<HistoryItem[]>('calchub_history', []);
  const [favorites, setFavorites] = useLocalStorage<CalculatorId[]>('calchub_favorites', ['emi', 'sip', 'bmi']); // default favorites
  
  const { 
    analytics, 
    trackView, 
    trackCalculation, 
    getTotalCalculations 
  } = useCalculatorTracker();

  // History sync handlers
  const handleAddHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    const newItem: HistoryItem = {
      ...item,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
    };
    setHistory((prev) => [newItem, ...prev].slice(0, 50)); // cap at 50 logs
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  // Favorites handler
  const handleToggleFavorite = (id: CalculatorId) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((favId) => favId !== id) : [...prev, id]
    );
  };

  const totalCalculations = getTotalCalculations();

  return (
    <BrowserRouter>
      <DashboardLayout
        favorites={favorites}
        history={history}
        onDeleteHistoryItem={handleDeleteHistoryItem}
        onClearHistory={handleClearHistory}
      >
        <Routes>
          {/* Main Dashboard Root */}
          <Route
            path="/"
            element={
              <DashboardHome
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                analytics={analytics}
                totalCalculations={totalCalculations}
              />
            }
          />

          {/* Financial Suite */}
          <Route
            path="/finance/emi"
            element={
              <EMICalculator
                onAddHistory={handleAddHistory}
                isFavorite={favorites.includes('emi')}
                onToggleFavorite={() => handleToggleFavorite('emi')}
                trackView={trackView}
                trackCalculation={trackCalculation}
              />
            }
          />
          <Route
            path="/finance/gst"
            element={
              <GSTCalculator
                onAddHistory={handleAddHistory}
                isFavorite={favorites.includes('gst')}
                onToggleFavorite={() => handleToggleFavorite('gst')}
                trackView={trackView}
                trackCalculation={trackCalculation}
              />
            }
          />
          <Route
            path="/finance/sip"
            element={
              <SIPCalculator
                onAddHistory={handleAddHistory}
                isFavorite={favorites.includes('sip')}
                onToggleFavorite={() => handleToggleFavorite('sip')}
                trackView={trackView}
                trackCalculation={trackCalculation}
              />
            }
          />
          <Route
            path="/finance/compound"
            element={
              <CompoundCalculator
                onAddHistory={handleAddHistory}
                isFavorite={favorites.includes('compound')}
                onToggleFavorite={() => handleToggleFavorite('compound')}
                trackView={trackView}
                trackCalculation={trackCalculation}
              />
            }
          />
          <Route
            path="/finance/affordability"
            element={
              <AffordabilityCalculator
                onAddHistory={handleAddHistory}
                isFavorite={favorites.includes('affordability')}
                onToggleFavorite={() => handleToggleFavorite('affordability')}
                trackView={trackView}
                trackCalculation={trackCalculation}
              />
            }
          />

          {/* Health Suite */}
          <Route
            path="/health/bmi"
            element={
              <BMICalculator
                onAddHistory={handleAddHistory}
                isFavorite={favorites.includes('bmi')}
                onToggleFavorite={() => handleToggleFavorite('bmi')}
                trackView={trackView}
                trackCalculation={trackCalculation}
              />
            }
          />
          <Route
            path="/health/calorie"
            element={
              <CalorieCalculator
                onAddHistory={handleAddHistory}
                isFavorite={favorites.includes('calorie')}
                onToggleFavorite={() => handleToggleFavorite('calorie')}
                trackView={trackView}
                trackCalculation={trackCalculation}
              />
            }
          />
          <Route
            path="/health/water"
            element={
              <WaterCalculator
                onAddHistory={handleAddHistory}
                isFavorite={favorites.includes('water')}
                onToggleFavorite={() => handleToggleFavorite('water')}
                trackView={trackView}
                trackCalculation={trackCalculation}
              />
            }
          />

          {/* Utility Suite */}
          <Route
            path="/utility/age"
            element={
              <AgeCalculator
                onAddHistory={handleAddHistory}
                isFavorite={favorites.includes('age')}
                onToggleFavorite={() => handleToggleFavorite('age')}
                trackView={trackView}
                trackCalculation={trackCalculation}
              />
            }
          />
          <Route
            path="/utility/percentage"
            element={
              <PercentageCalculator
                onAddHistory={handleAddHistory}
                isFavorite={favorites.includes('percentage')}
                onToggleFavorite={() => handleToggleFavorite('percentage')}
                trackView={trackView}
                trackCalculation={trackCalculation}
              />
            }
          />
          <Route
            path="/utility/units"
            element={
              <UnitConverter
                onAddHistory={handleAddHistory}
                isFavorite={favorites.includes('units')}
                onToggleFavorite={() => handleToggleFavorite('units')}
                trackView={trackView}
                trackCalculation={trackCalculation}
              />
            }
          />
          <Route
            path="/utility/timezone"
            element={
              <TimeZoneConverter
                onAddHistory={handleAddHistory}
                isFavorite={favorites.includes('timezone')}
                onToggleFavorite={() => handleToggleFavorite('timezone')}
                trackView={trackView}
                trackCalculation={trackCalculation}
              />
            }
          />
        </Routes>
      </DashboardLayout>
    </BrowserRouter>
  );
}

export default App;
