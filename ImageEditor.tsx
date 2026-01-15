import React, { useEffect, useRef, useState } from 'react';

interface ImageEditorProps {
  imageUrl: string;
  onSave: (base64: string, mimeType: string) => void;
  onCancel: () => void;
}

type FilterType = 'none' | 'grayscale' | 'sepia' | 'invert' | 'warm';
type CropType = 'original' | 'square';

interface EditorState {
  rotation: number;
  filter: FilterType;
  crop: CropType;
}

export const ImageEditor: React.FC<ImageEditorProps> = ({ imageUrl, onSave, onCancel }) => {
  // History State
  const [history, setHistory] = useState<EditorState[]>([{
    rotation: 0,
    filter: 'none',
    crop: 'original'
  }]);
  const [historyIndex, setHistoryIndex] = useState(0);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Derived current state
  const currentState = history[historyIndex];
  const { rotation, filter, crop } = currentState;

  useEffect(() => {
    renderCanvas();
  }, [currentState]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateState = (updates: Partial<EditorState>) => {
    const nextState = { ...currentState, ...updates };
    
    // Prevent adding identical states (e.g. clicking the same filter twice)
    if (
      nextState.rotation === currentState.rotation &&
      nextState.filter === currentState.filter &&
      nextState.crop === currentState.crop
    ) {
      return;
    }

    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(nextState);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(prev => prev - 1);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(prev => prev + 1);
    }
  };

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;
    
    img.onload = () => {
      // 1. Calculate Crop Source Coordinates (applied to original image)
      let srcX = 0, srcY = 0, srcW = img.width, srcH = img.height;

      if (crop === 'square') {
        const minDim = Math.min(img.width, img.height);
        srcX = (img.width - minDim) / 2;
        srcY = (img.height - minDim) / 2;
        srcW = minDim;
        srcH = minDim;
      }

      // 2. Determine Canvas Output Dimensions
      // If rotated 90 or 270, dimensions swap
      const isRotatedSides = rotation % 180 !== 0;
      canvas.width = isRotatedSides ? srcH : srcW;
      canvas.height = isRotatedSides ? srcW : srcH;

      // 3. Clear and Draw
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();

      // Move to center to rotate
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);

      // Draw image centered relative to the rotation point
      // We draw the *cropped* portion of the source
      ctx.drawImage(
        img,
        srcX, srcY, srcW, srcH,
        -srcW / 2, -srcH / 2, srcW, srcH
      );

      ctx.restore();

      // 4. Apply Filters via Pixel Manipulation
      if (filter !== 'none') {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          
          if (filter === 'grayscale') {
            const avg = 0.3 * r + 0.59 * g + 0.11 * b;
            data[i] = avg; // R
            data[i + 1] = avg; // G
            data[i + 2] = avg; // B
          } else if (filter === 'sepia') {
             data[i] = (r * 0.393) + (g * 0.769) + (b * 0.189);
             data[i + 1] = (r * 0.349) + (g * 0.686) + (b * 0.168);
             data[i + 2] = (r * 0.272) + (g * 0.534) + (b * 0.131);
          } else if (filter === 'invert') {
            data[i] = 255 - r;
            data[i + 1] = 255 - g;
            data[i + 2] = 255 - b;
          } else if (filter === 'warm') {
            data[i] = r + 30; // Boost red
            data[i + 1] = g + 10; // Boost green slightly
            // Blue stays same (effectively reducing it relative to others)
          }
        }
        ctx.putImageData(imageData, 0, 0);
      }
    };
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL('image/png');
      const base64 = dataUrl.split(',')[1];
      onSave(base64, 'image/png');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 p-4 animate-fade-in">
      <div className="w-full max-w-4xl h-full max-h-[90vh] flex flex-col bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-slate-800 bg-slate-900">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
            Edit Image
          </h3>
          <button onClick={onCancel} className="text-slate-400 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Canvas Area */}
        <div className="flex-grow bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-slate-800 flex items-center justify-center p-4 overflow-auto">
          <canvas 
            ref={canvasRef} 
            className="max-w-full max-h-full object-contain shadow-2xl border border-slate-700" 
          />
        </div>

        {/* Controls */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 space-y-4">
          
          {/* History Controls */}
          <div className="flex justify-between items-center pb-2 border-b border-slate-800/50">
            <div className="text-xs text-slate-500 font-mono flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${historyIndex === history.length - 1 ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
              EDIT {historyIndex + 1} OF {history.length}
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleUndo} 
                disabled={historyIndex === 0}
                className={`p-1.5 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium ${historyIndex === 0 ? 'text-slate-700 cursor-not-allowed' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                title="Undo (Ctrl+Z)"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" /></svg>
                Undo
              </button>
              <button 
                onClick={handleRedo} 
                disabled={historyIndex === history.length - 1}
                className={`p-1.5 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium ${historyIndex === history.length - 1 ? 'text-slate-700 cursor-not-allowed' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                title="Redo (Ctrl+Y)"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" /></svg>
                Redo
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 justify-center pt-2">
            {/* Rotate */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rotate</span>
              <button 
                onClick={() => updateState({ rotation: (rotation + 90) % 360 })}
                className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors border border-slate-700"
                title="Rotate 90°"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              </button>
            </div>

            {/* Crop */}
             <div className="flex flex-col items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Crop</span>
              <div className="flex gap-2">
                <button 
                  onClick={() => updateState({ crop: 'original' })}
                  className={`px-3 py-1 text-xs rounded-md transition-colors border ${crop === 'original' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'}`}
                >
                  Full
                </button>
                <button 
                  onClick={() => updateState({ crop: 'square' })}
                  className={`px-3 py-1 text-xs rounded-md transition-colors border ${crop === 'square' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'}`}
                >
                  Square
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Filters</span>
              <div className="flex gap-1 bg-slate-800 p-1 rounded-lg border border-slate-700">
                {(['none', 'grayscale', 'sepia', 'warm', 'invert'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => updateState({ filter: f })}
                    className={`px-3 py-1 text-xs rounded-md capitalize transition-colors ${filter === f ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-800">
            <div className="flex gap-3">
              <button 
                onClick={onCancel}
                className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                className="px-6 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-lg shadow-indigo-500/20 transition-all transform hover:scale-105"
              >
                Apply Changes
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};