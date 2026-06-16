import React from 'react';
import { ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto border-t border-white/5 bg-zinc-950/40 py-4 px-6 text-zinc-500">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between text-xs">
        <div>
          <span>Built by </span>
          <span className="font-semibold text-zinc-300">Harsh Kumar Anand</span>
          <span className="mx-2">|</span>
          <a
            href="mailto:harshbabu06@gmail.com"
            className="hover:text-indigo-400 font-mono transition-colors"
          >
            harshbabu06@gmail.com
          </a>
        </div>
        
        <div className="flex items-center gap-4">
          <a
            href="https://digitalheroesco.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <span>Built for Digital Heroes</span>
            <ExternalLink size={10} />
          </a>
          <span>© 2026 CalcHub Pro</span>
        </div>
      </div>
    </footer>
  );
};
