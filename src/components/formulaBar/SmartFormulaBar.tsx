import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, CornerDownLeft, Sparkles, Copy, Check, ArrowRight } from 'lucide-react';
import { parseSmartFormula } from '../../utils/parsers';
import { calculatorsList } from '../../utils/calculatorsList';
import { LucideIcon } from '../shared/LucideIcon';
import { CalculatorDef } from '../../types';

export const SmartFormulaBar: React.FC = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Evaluate query
  const formulaResult = parseSmartFormula(query);

  // Filter calculators
  const filteredCalculators = query.trim()
    ? calculatorsList.filter((calc) => {
        const q = query.toLowerCase();
        return (
          calc.name.toLowerCase().includes(q) ||
          calc.description.toLowerCase().includes(q) ||
          calc.suite.toLowerCase().includes(q) ||
          calc.keywords.some((kw) => kw.toLowerCase().includes(q))
        );
      })
    : [];

  const showDropdown = focused && (query.trim().length > 0);
  const totalOptionsCount = (formulaResult.matched ? 1 : 0) + filteredCalculators.length;

  // Key bindings (Ctrl+K or / to focus search)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.key === 'k') || (e.key === '/' && document.activeElement !== inputRef.current)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % totalOptionsCount);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + totalOptionsCount) % totalOptionsCount);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSelect();
    } else if (e.key === 'Escape') {
      setFocused(false);
      inputRef.current?.blur();
    }
  };

  const handleSelect = (index = selectedIndex) => {
    if (formulaResult.matched && index === 0) {
      if (formulaResult.targetCalculatorId) {
        const targetCalc = calculatorsList.find((c) => c.id === formulaResult.targetCalculatorId);
        if (targetCalc) {
          navigate(targetCalc.path);
          setFocused(false);
          setQuery('');
        }
      }
    } else {
      const calcIndex = formulaResult.matched ? index - 1 : index;
      const targetCalc = filteredCalculators[calcIndex];
      if (targetCalc) {
        navigate(targetCalc.path);
        setFocused(false);
        setQuery('');
      }
    }
  };

  const handleCopyValue = (val: string | number, label: string, e: React.MouseEvent) => {
    e.stopPropagation();
    // Strip symbols like currency or units for pure copy, or copy as is
    navigator.clipboard.writeText(val.toString());
    setCopiedLabel(label);
    setTimeout(() => setCopiedLabel(null), 2000);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl z-30">
      {/* Search Input Bar */}
      <div className={`relative flex items-center rounded-xl border bg-zinc-950 px-3.5 py-2.5 transition-all duration-300 ${
        focused 
          ? 'border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.15)] bg-zinc-950' 
          : 'border-white/5 bg-zinc-900/60 hover:border-zinc-800'
      }`}>
        <Search className="h-5 w-5 text-zinc-500 mr-2.5 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(0);
          }}
          onFocus={() => setFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder="Type formula (e.g. '10000 + 18% GST' or '25 years to days') or search calculators..."
          className="w-full bg-transparent text-sm font-medium text-white placeholder-zinc-500 outline-none"
        />
        <div className="hidden items-center gap-1 text-[10px] font-medium text-zinc-500 md:flex">
          <kbd className="rounded bg-zinc-800 border border-zinc-700 px-1.5 py-0.5">Ctrl</kbd>
          <kbd className="rounded bg-zinc-800 border border-zinc-700 px-1.5 py-0.5">K</kbd>
        </div>
      </div>

      {/* Dropdown Overlay Panel */}
      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-zinc-800 bg-zinc-950 p-2 shadow-2xl shadow-black/80 max-h-[420px] overflow-y-auto scrollbar-thin">
          
          {/* 1. Smart Formula Engine Result */}
          {formulaResult.matched && (
            <div 
              onClick={() => handleSelect(0)}
              className={`rounded-lg border p-3 mb-2 cursor-pointer transition-all duration-150 ${
                selectedIndex === 0 
                  ? 'border-indigo-500/30 bg-indigo-500/5' 
                  : 'border-white/5 bg-zinc-900/40 hover:bg-zinc-900/80 hover:border-zinc-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs uppercase tracking-wider">
                  <Sparkles size={14} className="animate-pulse" />
                  <span>Smart Calculation</span>
                </div>
                {formulaResult.targetCalculatorId && (
                  <span className="text-[10px] text-indigo-400/80 flex items-center gap-1">
                    Open detailed calculator <ArrowRight size={10} />
                  </span>
                )}
              </div>

              <h4 className="text-sm font-semibold text-white mt-1">{formulaResult.title}</h4>
              <p className="text-xs text-zinc-400 mt-0.5">{formulaResult.summary}</p>

              {/* Outputs grid */}
              <div className="grid grid-cols-3 gap-2 mt-3">
                {formulaResult.details.map((detail) => (
                  <div 
                    key={detail.label}
                    onClick={(e) => handleCopyValue(detail.value, detail.label, e)}
                    className="group flex flex-col items-center justify-center rounded bg-zinc-950/80 border border-white/5 p-2 text-center relative hover:border-zinc-800"
                  >
                    <span className="text-[9px] text-zinc-500 uppercase tracking-wider">{detail.label}</span>
                    <span className="text-xs font-bold text-white mt-0.5 select-all">{detail.value}</span>
                    
                    {/* Copy indicator overlay */}
                    <div className="absolute right-1 top-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {copiedLabel === detail.label ? (
                        <Check size={10} className="text-emerald-400" />
                      ) : (
                        <Copy size={10} className="text-zinc-500 hover:text-white" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Direct Matching Calculators List */}
          {filteredCalculators.length > 0 && (
            <div className="space-y-0.5">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Calculator Match Suggestion ({filteredCalculators.length})
              </div>
              {filteredCalculators.map((calc, idx) => {
                const adjustedIndex = formulaResult.matched ? idx + 1 : idx;
                const isSelected = selectedIndex === adjustedIndex;
                return (
                  <div
                    key={calc.id}
                    onClick={() => handleSelect(adjustedIndex)}
                    onMouseEnter={() => setSelectedIndex(adjustedIndex)}
                    className={`flex items-center justify-between rounded-lg px-3 py-2.5 cursor-pointer transition-all duration-150 ${
                      isSelected 
                        ? 'bg-white/5 text-white' 
                        : 'text-zinc-400 hover:bg-zinc-900/40 hover:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-1.5 rounded-lg ${
                        calc.suite === 'financial' 
                          ? 'bg-indigo-500/10 text-indigo-400' 
                          : calc.suite === 'health' 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : 'bg-violet-500/10 text-violet-400'
                      }`}>
                        <LucideIcon name={calc.icon} size={16} />
                      </div>
                      <div>
                        <span className="text-sm font-semibold block">{calc.name}</span>
                        <span className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5">{calc.description}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-bold tracking-wider ${
                        calc.suite === 'financial' 
                          ? 'bg-indigo-500/10 text-indigo-300' 
                          : calc.suite === 'health' 
                          ? 'bg-emerald-500/10 text-emerald-300' 
                          : 'bg-violet-500/10 text-violet-300'
                      }`}>
                        {calc.suite}
                      </span>
                      {isSelected && (
                        <div className="flex items-center gap-1 text-[9px] text-zinc-500">
                          <kbd className="rounded border border-zinc-700 bg-zinc-900 px-1 py-0.5">Enter</kbd>
                          <CornerDownLeft size={8} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 3. Empty Search Feedback */}
          {totalOptionsCount === 0 && (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <span className="text-sm text-zinc-400 font-medium">No results found for "{query}"</span>
              <span className="text-xs text-zinc-600 mt-1 max-w-[280px]">
                Try spelling terms differently or use operators like + or % (e.g., "gst", "sip", "bmi").
              </span>
            </div>
          )}

        </div>
      )}
    </div>
  );
};
