import React from 'react';
import { GeneratedImage } from '../types';

interface HistoryListProps {
  history: GeneratedImage[];
  onSelect: (image: GeneratedImage) => void;
  onClear: () => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({ history, onSelect, onClear }) => {
  if (history.length === 0) return null;

  return (
    <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl mt-6 animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          History
        </h3>
        <button 
          onClick={onClear}
          className="text-xs text-slate-400 hover:text-red-400 transition-colors font-medium"
        >
          Clear All
        </button>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-3 max-h-[320px] overflow-y-auto pr-2">
        {history.map((img) => (
          <button 
            key={img.timestamp} 
            onClick={() => onSelect(img)}
            className="group relative aspect-square rounded-lg overflow-hidden border border-slate-700 hover:border-indigo-500 transition-all focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-900"
            title={img.prompt}
          >
            <img 
              src={img.url} 
              alt={img.prompt} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-80 group-hover:opacity-100" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-1.5">
              <p className="text-[10px] text-white truncate w-full text-left leading-tight">{img.prompt}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};