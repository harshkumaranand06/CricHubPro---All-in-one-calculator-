import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { 
  Landmark, Percent, TrendingUp, Coins, Home, Scale, Flame, Droplet, Calendar, 
  Ruler, Globe, LayoutDashboard, Star, Clock, Menu, X, ExternalLink 
} from 'lucide-react';
import { calculatorsList } from '../../utils/calculatorsList';
import { CalculatorId } from '../../types';

interface SidebarProps {
  favorites: CalculatorId[];
  onOpenHistory: () => void;
  isOpenMobile: boolean;
  setIsOpenMobile: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  favorites,
  onOpenHistory,
  isOpenMobile,
  setIsOpenMobile,
}) => {
  const location = useLocation();
  const [collapsedSuites, setCollapsedSuites] = useState({
    financial: false,
    health: false,
    utility: false,
  });

  const toggleSuite = (suite: 'financial' | 'health' | 'utility') => {
    setCollapsedSuites((prev) => ({
      ...prev,
      [suite]: !prev[suite],
    }));
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Landmark': return <Landmark size={16} />;
      case 'Percent': return <Percent size={16} />;
      case 'TrendingUp': return <TrendingUp size={16} />;
      case 'Coins': return <Coins size={16} />;
      case 'Home': return <Home size={16} />;
      case 'Scale': return <Scale size={16} />;
      case 'Flame': return <Flame size={16} />;
      case 'Droplet': return <Droplet size={16} />;
      case 'Calendar': return <Calendar size={16} />;
      case 'Ruler': return <Ruler size={16} />;
      case 'Globe': return <Globe size={16} />;
      default: return null;
    }
  };

  const suites = [
    { id: 'financial', label: 'Financial Suite', color: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5' },
    { id: 'health', label: 'Health Suite', color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' },
    { id: 'utility', label: 'Utility Suite', color: 'text-violet-400 border-violet-500/20 bg-violet-500/5' },
  ] as const;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-zinc-950 p-4 border-r border-white/5 text-zinc-300">
      {/* Brand Logo Header */}
      <div className="flex items-center justify-between pb-6 pt-2">
        <Link to="/" className="flex items-center gap-2" onClick={() => setIsOpenMobile(false)}>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-600 font-display text-lg font-bold text-white shadow-lg shadow-indigo-500/20">
            C
          </div>
          <div>
            <span className="font-display font-bold tracking-tight text-white text-lg">CalcHub <span className="text-indigo-400">Pro</span></span>
            <span className="block text-[9px] text-zinc-500 tracking-widest uppercase font-semibold">10x Calculation engine</span>
          </div>
        </Link>
        {isOpenMobile && (
          <button 
            onClick={() => setIsOpenMobile(false)}
            className="rounded-lg border border-white/5 p-1 text-zinc-400 hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Main Navigation Links */}
      <div className="flex-1 overflow-y-auto space-y-5 pr-1 py-2 scrollbar-thin">
        {/* Dashboard Link */}
        <div>
          <NavLink
            to="/"
            end
            onClick={() => setIsOpenMobile(false)}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-white/5 text-white shadow-inner border-l-2 border-indigo-500 pl-2.5'
                  : 'hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <LayoutDashboard size={16} />
            <span>Dashboard Workspace</span>
          </NavLink>
        </div>

        {/* Suites loop */}
        {suites.map((suite) => {
          const calcs = calculatorsList.filter((c) => c.suite === suite.id);
          const isCollapsed = collapsedSuites[suite.id];

          return (
            <div key={suite.id} className="space-y-1">
              <button
                onClick={() => toggleSuite(suite.id)}
                className="flex w-full items-center justify-between px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-500 hover:text-zinc-300"
              >
                <span>{suite.label}</span>
                <span className="text-[10px] text-zinc-600">{isCollapsed ? '+' : '−'}</span>
              </button>

              {!isCollapsed && (
                <div className="space-y-0.5 border-l border-white/5 ml-3 pl-2">
                  {calcs.map((calc) => {
                    const isFav = favorites.includes(calc.id);
                    return (
                      <NavLink
                        key={calc.id}
                        to={calc.path}
                        onClick={() => setIsOpenMobile(false)}
                        className={({ isActive }) =>
                          `flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-150 ${
                            isActive
                              ? 'bg-indigo-500/10 text-indigo-300 border-l-2 border-indigo-500 pl-2'
                              : 'hover:bg-white/5 hover:text-zinc-200'
                          }`
                        }
                      >
                        <div className="flex items-center gap-2">
                          {getIcon(calc.icon)}
                          <span>{calc.name}</span>
                        </div>
                        {isFav && <Star size={10} className="text-amber-400" fill="currentColor" />}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Global Controls */}
        <div className="pt-4 border-t border-white/5 space-y-1">
          <button
            onClick={() => {
              onOpenHistory();
              setIsOpenMobile(false);
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium hover:bg-white/5 hover:text-white transition-all"
          >
            <Clock size={14} />
            <span>View Calculation History</span>
          </button>
        </div>
      </div>

      {/* Mandatory Creator Info & Digital Heroes Anchor */}
      <div className="mt-auto border-t border-white/5 pt-4 pb-2 space-y-3">
        {/* Creator Identity */}
        <div className="rounded-lg bg-zinc-900/50 p-3 border border-white/5">
          <div className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Assignment Builder</div>
          <div className="text-xs font-semibold text-white mt-1">Harsh Kumar Anand</div>
          <a 
            href="mailto:harshbabu06@gmail.com" 
            className="text-[10px] text-indigo-400 hover:text-indigo-300 hover:underline block truncate mt-0.5 font-mono"
          >
            harshbabu06@gmail.com
          </a>
        </div>

        {/* Built for Digital Heroes Button */}
        <a
          href="https://digitalheroesco.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 px-3 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-900/10 hover:from-emerald-400 hover:to-teal-500 transition-all duration-200"
        >
          <span>Built for Digital Heroes</span>
          <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 h-full shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {isOpenMobile && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden animate-fadeIn"
          onClick={() => setIsOpenMobile(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside 
        className={`fixed bottom-0 top-0 left-0 z-40 w-64 transform transition-transform duration-300 ease-in-out lg:hidden lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
};
