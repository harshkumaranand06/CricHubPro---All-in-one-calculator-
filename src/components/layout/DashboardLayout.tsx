import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';
import { SmartFormulaBar } from '../formulaBar/SmartFormulaBar';
import { HistoryDrawer } from '../shared/HistoryDrawer';
import { Menu, Clock, Star } from 'lucide-react';
import { HistoryItem, CalculatorId } from '../../types';

interface DashboardLayoutProps {
  children: React.ReactNode;
  favorites: CalculatorId[];
  history: HistoryItem[];
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  favorites,
  history,
  onDeleteHistoryItem,
  onClearHistory,
}) => {
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [isOpenHistory, setIsOpenHistory] = useState(false);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-100 font-sans antialiased">
      {/* Sidebar navigation */}
      <Sidebar
        favorites={favorites}
        onOpenHistory={() => setIsOpenHistory(true)}
        isOpenMobile={isOpenMobile}
        setIsOpenMobile={setIsOpenMobile}
      />

      {/* Main Container */}
      <div className="flex flex-1 flex-col h-full overflow-hidden">
        {/* Header bar */}
        <header className="flex h-16 items-center justify-between border-b border-white/5 bg-zinc-950/80 px-4 md:px-6 backdrop-blur-md z-20 shrink-0">
          
          {/* Mobile menu trigger */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
              onClick={() => setIsOpenMobile(true)}
              className="rounded-lg border border-white/5 bg-zinc-900 p-2 text-zinc-400 hover:text-white"
            >
              <Menu size={18} />
            </button>
            <span className="font-display font-bold text-white text-sm">CalcHub</span>
          </div>

          {/* Centered Smart Search & Formula Bar */}
          <div className="hidden lg:flex flex-1 justify-center max-w-xl mx-auto">
            <SmartFormulaBar />
          </div>

          {/* Quick Access Right Side Controls */}
          <div className="flex items-center gap-2">
            {/* Quick favorites count status */}
            <div className="hidden md:flex items-center gap-1.5 rounded-lg border border-white/5 bg-zinc-900/60 px-3 py-1.5 text-xs text-zinc-400">
              <Star size={12} className="text-amber-400" fill="currentColor" />
              <span>Favorites</span>
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {favorites.length}
              </span>
            </div>

            {/* Quick history toggle */}
            <button
              onClick={() => setIsOpenHistory(true)}
              className="flex items-center gap-1.5 rounded-lg border border-white/5 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:border-zinc-700 hover:text-white transition-all duration-200"
            >
              <Clock size={14} />
              <span className="hidden sm:inline">History</span>
              {history.length > 0 && (
                <span className="rounded-full bg-indigo-500 h-2 w-2 animate-pulse" />
              )}
            </button>
          </div>
        </header>

        {/* Mobile Formula Bar (only visible on mobile below lg screens) */}
        <div className="lg:hidden px-4 py-3 bg-zinc-950 border-b border-white/5 shrink-0 z-20">
          <SmartFormulaBar />
        </div>

        {/* Workspace views area */}
        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-6 md:py-8 bg-zinc-950 flex flex-col scrollbar-thin">
          <div className="mx-auto w-full max-w-6xl flex-1 flex flex-col">
            {children}
          </div>
          
          <Footer />
        </main>
      </div>

      {/* Calculation history slider drawer */}
      <HistoryDrawer
        isOpen={isOpenHistory}
        onClose={() => setIsOpenHistory(false)}
        history={history}
        onDelete={onDeleteHistoryItem}
        onClear={onClearHistory}
      />
    </div>
  );
};
