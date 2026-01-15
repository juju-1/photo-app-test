import React from 'react';
import { GeneratedImage } from '../types';

interface ResultViewerProps {
  image: GeneratedImage | null;
  onDownload: () => void;
  onReusePrompt: (prompt: string) => void;
}

export const ResultViewer: React.FC<ResultViewerProps> = ({ image, onDownload, onReusePrompt }) => {
  if (!image) return null;

  return (
    <div className="bg-slate-800 rounded-2xl shadow-xl border border-slate-700 overflow-hidden animate-fade-in">
      <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400"></span>
          Generated Result
        </h3>
        <button
          onClick={onDownload}
          className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          Download
        </button>
      </div>
      
      <div className="relative bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-slate-900 p-2 md:p-6 flex items-center justify-center min-h-[300px]">
        <img 
          src={image.url} 
          alt="Generated Art" 
          className="max-w-full h-auto rounded-lg shadow-2xl border border-slate-700" 
        />
      </div>

      <div className="p-4 bg-slate-800/80 border-t border-slate-700/50">
        <div className="flex justify-between items-start gap-4">
          <div className="flex-grow">
            <p className="text-slate-400 text-xs font-mono mb-1 uppercase tracking-wider">Prompt Used</p>
            <p className="text-slate-200 text-sm italic leading-relaxed">"{image.prompt}"</p>
          </div>
          <button
            onClick={() => onReusePrompt(image.prompt)}
            className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium rounded-lg transition-colors border border-slate-600 group"
            title="Edit this prompt to generate a new variation"
          >
            <svg className="w-3.5 h-3.5 text-indigo-400 group-hover:text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
            Remix
          </button>
        </div>
      </div>
    </div>
  );
};