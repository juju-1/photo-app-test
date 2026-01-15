import React from 'react';

interface PromptHistoryProps {
  prompts: string[];
  onSelect: (prompt: string) => void;
  onClear: () => void;
}

export const PromptHistory: React.FC<PromptHistoryProps> = ({ prompts, onSelect, onClear }) => {
  if (prompts.length === 0) return null;

  return (
    <div className="mt-6 pt-4 border-t border-slate-700/50 animate-fade-in">
      <div className="flex justify-between items-center mb-3">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Recent Prompts
        </h4>
        <button 
          onClick={onClear}
          className="text-[10px] text-slate-500 hover:text-red-400 transition-colors uppercase font-medium tracking-wide"
        >
          Clear
        </button>
      </div>
      <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
        {prompts.map((p, i) => (
          <button
            key={i}
            onClick={() => onSelect(p)}
            className="w-full text-left group p-2.5 rounded-lg bg-slate-900/50 hover:bg-slate-800 border border-slate-700/50 hover:border-indigo-500/50 transition-all flex items-start gap-2.5"
          >
            <span className="text-indigo-500/40 group-hover:text-indigo-400 mt-0.5 flex-shrink-0">
               <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </span>
            <span className="text-xs text-slate-400 group-hover:text-slate-200 line-clamp-2 leading-relaxed font-medium">
              {p}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};