import React from 'react';
import { X, Trash2, Calendar, FileOutput, Copy, Check } from 'lucide-react';
import { HistoryItem } from '../../types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onDelete: (id: string) => void;
  onClear: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onDelete,
  onClear,
}) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (item: HistoryItem) => {
    const formatted = `[CalcHub Pro] ${item.calculatorName} Result
Timestamp: ${new Date(item.timestamp).toLocaleString()}
Inputs: ${Object.entries(item.inputs)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ')}
Outputs: ${Object.entries(item.outputs)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ')}`;

    navigator.clipboard.writeText(formatted);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExport = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `calchub_history_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fadeIn">
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/5 bg-zinc-950 p-6 shadow-2xl animate-slideInRight">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-white">Calculation History</h3>
            <p className="text-xs text-zinc-400">Your recent calculations are stored locally</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/5 bg-zinc-900 p-1.5 text-zinc-400 hover:border-zinc-700 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Action Controls */}
        {history.length > 0 && (
          <div className="flex gap-2 py-3 border-b border-white/5">
            <button
              onClick={handleExport}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/5 bg-zinc-900 py-2 text-xs text-zinc-300 hover:border-zinc-700 hover:text-white"
            >
              <FileOutput size={14} /> Export JSON
            </button>
            <button
              onClick={onClear}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-500/20 bg-red-950/10 py-2 text-xs text-red-400 hover:border-red-500/40 hover:bg-red-950/20"
            >
              <Trash2 size={14} /> Clear All
            </button>
          </div>
        )}

        {/* Content Log List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
          {history.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <div className="rounded-full bg-zinc-900 p-3 text-zinc-600 mb-3">
                <Calendar size={24} />
              </div>
              <p className="text-sm font-medium text-zinc-400">No calculation history yet</p>
              <p className="text-xs text-zinc-600 mt-1 max-w-[200px]">Perform a calculation to see log records here</p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="group relative rounded-xl border border-white/5 bg-zinc-900/40 p-4 transition-all hover:border-zinc-800 hover:bg-zinc-900/60"
              >
                {/* Meta details */}
                <div className="flex justify-between items-center text-[10px] text-zinc-500 mb-1.5 font-mono">
                  <span>{item.calculatorName}</span>
                  <span>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                {/* Subtitle query */}
                <p className="text-xs font-semibold text-zinc-200 line-clamp-1 mb-2">
                  {item.query}
                </p>

                {/* Grid Inputs/Outputs */}
                <div className="grid grid-cols-2 gap-2 rounded-lg bg-zinc-950/50 p-2 text-[11px] text-zinc-400">
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider text-zinc-600">Inputs</span>
                    {Object.entries(item.inputs).map(([k, v]) => (
                      <div key={k} className="truncate">
                        <span className="capitalize">{k}:</span> <span className="text-zinc-300 font-medium">{v}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-l border-white/5 pl-2">
                    <span className="block text-[9px] uppercase tracking-wider text-zinc-600">Outputs</span>
                    {Object.entries(item.outputs).slice(0, 3).map(([k, v]) => (
                      <div key={k} className="truncate">
                        <span className="capitalize">{k}:</span> <span className="text-indigo-400 font-bold">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hover Quick Actions */}
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    onClick={() => handleCopy(item)}
                    className="rounded-md bg-zinc-950 p-1 text-zinc-400 hover:text-white hover:bg-zinc-800"
                    title="Copy calculation summary"
                  >
                    {copiedId === item.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  </button>
                  <button
                    onClick={() => onDelete(item.id)}
                    className="rounded-md bg-zinc-950 p-1 text-zinc-500 hover:text-red-400 hover:bg-red-950/20"
                    title="Delete item"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
